import React, { useState } from 'react';
import { 
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Button,
  VStack,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  useDisclosure
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { LoginTab } from './LoginTab';
import { SignupTab } from './SignupTab';

/**
 * Enhanced Login Modal Component
 * 
 * ARCHITECTURE IMPROVEMENTS:
 * - Split into separate tab components for login/signup
 * - Better UX with tab-based interface
 * - Improved form validation and error handling
 * - Using shared components and hooks
 * - Cleaner state management
 */
export function LoginModal() {
  const navigate = useNavigate();
  const { isOpen, onClose } = useDisclosure({ defaultIsOpen: true });
  const [tabIndex, setTabIndex] = useState(0);

  const handleClose = () => {
    navigate('/');
    onClose();
  };

  const handleTabChange = (index) => {
    setTabIndex(index);
  };

  const switchToLogin = () => {
    setTabIndex(0);
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={handleClose} 
      size="lg" 
      closeOnOverlayClick={false}
      isCentered
    >
      <ModalOverlay bg="blackAlpha.600" backdropFilter="blur(4px)" />
      <ModalContent mx={4}>
        <ModalHeader pb={2} fontFamily="'Roboto', sans-serif">
          Welcome to DataVault
        </ModalHeader>
        <ModalCloseButton />
        
        <ModalBody pb={6}>
          <Tabs 
            index={tabIndex} 
            onChange={handleTabChange}
            variant="soft-rounded"
            colorScheme="blue"
          >
            <TabList mb={6} justifyContent="center">
              <Tab fontFamily="'Roboto', sans-serif" px={8}>
                Log In
              </Tab>
              <Tab fontFamily="'Roboto', sans-serif" px={8}>
                Sign Up
              </Tab>
            </TabList>
            
            <TabPanels>
              <TabPanel p={0}>
                <LoginTab onClose={handleClose} />
              </TabPanel>
              <TabPanel p={0}>
                <SignupTab 
                  onClose={handleClose} 
                  onSwitchToLogin={switchToLogin}
                />
              </TabPanel>
            </TabPanels>
          </Tabs>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}

export default LoginModal; 