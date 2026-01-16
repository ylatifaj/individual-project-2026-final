import React, { useState, useEffect, useContext } from 'react';
import { useAuth } from '../../auth/hooks/useAuth';
import { getMyDatabases, getDatabaseUsersList, getDatabaseUsers } from '../../../services/api';
import { LoadingSpinner } from '../../../shared/components/ui/LoadingSpinner';
import { ErrorAlert } from '../../../shared/components/ui/ErrorDisplay';
import { AuthContext } from '../../../core/contexts/AuthContext';
import './ControllerDatabaseUsers.css';

const ControllerDatabaseUsers = () => {
  const { user } = useAuth();
  const { token } = useContext(AuthContext);
  const [myDatabases, setMyDatabases] = useState([]);
  const [selectedDatabase, setSelectedDatabase] = useState(null);
  const [databaseUsers, setDatabaseUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch controller's databases
  const fetchMyDatabases = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await getMyDatabases(token);
      setMyDatabases(response);
    } catch (err) {
      setError('Error fetching databases: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  // Fetch users from selected database
  const fetchDatabaseUsers = async (databaseId) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await getDatabaseUsersList(token, databaseId);
      setDatabaseUsers(response.users || []);
      setSelectedUser(null);
      setUserData(null);
    } catch (err) {
      setError('Error fetching users: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  // Fetch user data from selected database
  const fetchUserData = async (databaseId, userAfm) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await getDatabaseUsers(token, databaseId);
      
      // Find the specific user's data
      const userDataItem = response.find(item => item.userAfm === userAfm);
      if (userDataItem) {
        console.log('User data received:', userDataItem);
        console.log('Collections:', userDataItem.userData?.collections);
        setUserData(userDataItem);
      } else {
        setError('User data not found');
      }
    } catch (err) {
      setError('Error fetching user data: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  // Handle database selection
  const handleDatabaseSelect = (database) => {
    setSelectedDatabase(database);
    fetchDatabaseUsers(database.id);
  };

  // Handle user selection
  const handleUserSelect = (userAfm) => {
    setSelectedUser(userAfm);
    fetchUserData(selectedDatabase.id, userAfm);
  };

  // Helper function to format access control
  const formatAccessControl = (accessControl) => {
    switch (accessControl) {
      case 'READ_ONLY':
        return 'Read Only';
      case 'READ_RECTIFY':
        return 'Read+Rectify';
      case 'ERASE':
        return 'Erase';
      case 'RESTRICT_PROCESSING':
        return 'Restrict Processing';
      default:
        return accessControl;
    }
  };

  // Helper function to get class for access control badge
  const getAccessControlClass = (accessControl) => {
    switch (accessControl) {
      case 'READ_ONLY':
        return 'read-only';
      case 'READ_RECTIFY':
        return 'read-rectify';
      case 'ERASE':
        return 'erase';
      case 'RESTRICT_PROCESSING':
        return 'restrict-processing';
      default:
        return 'default';
    }
  };

  const getRowIdentifier = (document, fallbackIndex) => {
    let rowId;
    document.forEach((instance) => {
      if (instance?.dbField && instance.dbField.endsWith('._id')) {
        rowId = instance.value;
      }
    });
    if (!rowId) {
      document.forEach((instance) => {
        if (instance?.field === 'identifier' && !rowId) {
          rowId = instance.value;
        }
      });
    }
    return rowId || `Record ${fallbackIndex + 1}`;
  };

  const formatFieldValue = (value) => {
    if (value === null || value === undefined || value === '') {
      return 'N/A';
    }
    if (typeof value === 'object') {
      return JSON.stringify(value);
    }
    return String(value);
  };

  // Load databases on component mount
  useEffect(() => {
    if (user && user.primaryRole === 'CONTROLLER') {
      fetchMyDatabases();
    }
  }, [user]);

  // Check if user is a controller
  if (!user || user.primaryRole !== 'CONTROLLER') {
    return (
      <div className="controller-database-users">
        <div className="access-denied">
          <h2>Access Denied</h2>
          <p>Only Data Controllers can access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="controller-database-users">
      <div className="page-header">
        <h1>My Database Users</h1>
        <p>View and manage users from your mapped databases</p>
      </div>

      {error && (
        <ErrorAlert 
          error={error} 
          onClose={() => setError(null)} 
        />
      )}

      <div className="main-content">
        {/* Database Selection */}
        <div className="database-selection">
          <h2>Select Database</h2>
          {myDatabases.length === 0 ? (
            <div className="no-databases">
              <p>You haven't mapped any databases yet.</p>
              <p>Go to Database Management to add your first database.</p>
            </div>
          ) : (
            <div className="database-list">
              {myDatabases.map((database) => (
                <div
                  key={database.id}
                  className={`database-item ${selectedDatabase?.id === database.id ? 'selected' : ''}`}
                  onClick={() => handleDatabaseSelect(database)}
                >
                  <div className="database-info">
                    <h3>{database.dbName}</h3>
                    <p className="company-name">{database.companyName}</p>
                    <p className="database-type">{database.dbType.toUpperCase()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Users List */}
        {selectedDatabase && (
          <div className="users-section">
            <h2>Users in {selectedDatabase.dbName}</h2>
            {databaseUsers.length === 0 ? (
              <div className="no-users">
                <p>No users found in this database.</p>
              </div>
            ) : (
              <div className="users-list">
                {databaseUsers.map((userAfm) => (
                  <div
                    key={userAfm}
                    className={`user-item ${selectedUser === userAfm ? 'selected' : ''}`}
                    onClick={() => handleUserSelect(userAfm)}
                  >
                    <div className="user-afm">
                      <strong>AFM:</strong> {userAfm}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* User Data Display */}
        {userData && (
          <div className="user-data-section">
            <h2>User Data: {userData.userAfm}</h2>
            <div className="user-data-info">
              <div className="info-row">
                <strong>Database:</strong> {userData.databaseName}
              </div>
              <div className="info-row">
                <strong>Company:</strong> {userData.companyName}
              </div>
            </div>
            
            <div className="user-data-content">
              <h3>Data Collections</h3>
              {userData.userData && userData.userData.collections ? (
                <div className="collections">
                  {userData.userData.collections.map((collection, index) => (
                    <div key={index} className="collection-card">
                      <div className="collection-title">
                        {(userData.companyName || 'Company') + ' - ' + (collection.nameInDb || 'Collection')}
                      </div>
                      {collection.documents && collection.documents.length > 0 ? (
                        <div className="collection-body">
                          {collection.documents.map((document, docIndex) => {
                            const rowIdentifier = getRowIdentifier(document, docIndex);
                            return (
                              <div key={docIndex} className="document-card">
                                <div className="document-header">
                                  <span>{rowIdentifier}</span>
                                </div>
                                <div className="document-fields">
                                  {document.map((instance, instIndex) => (
                                    <div key={instIndex} className="user-data-card">
                                      <div className="field-label">{instance.field}</div>
                                      <div className="field-divider" />
                                      <div className="field-value">{formatFieldValue(instance.value)}</div>
                                      {(instance.accessControl || instance.price !== null && instance.price !== undefined) && (
                                        <div className="field-meta">
                                          {instance.accessControl && (
                                            <span className={`access-control-badge ${getAccessControlClass(instance.accessControl)}`}>
                                              {formatAccessControl(instance.accessControl)}
                                            </span>
                                          )}
                                          {instance.price !== null && instance.price !== undefined && (
                                            <span className="price-badge">
                                              €{Number(instance.price).toFixed(2)}
                                            </span>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p>No documents found</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p>No data collections found</p>
              )}
            </div>
          </div>
        )}
      </div>

      {loading && <LoadingSpinner />}
    </div>
  );
};

export default ControllerDatabaseUsers;
