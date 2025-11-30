import { useState, useCallback, useEffect } from 'react';

export const useModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentCat, setCurrentCat] = useState(null);

  // Open modal with specific cat
  const openModal = useCallback((cat) => {
    setCurrentCat(cat);
    setIsOpen(true);
  }, []);

  // Close modal
  const closeModal = useCallback(() => {
    setIsOpen(false);
    setCurrentCat(null);
  }, []);

  // Handle ESC key
  useEffect(() => {
    const handleEscKey = (event) => {
      if (event.key === 'Escape') {
        closeModal();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
      return () => {
        document.removeEventListener('keydown', handleEscKey);
      };
    }
  }, [isOpen, closeModal]);

  // Handle backdrop click
  const handleBackdropClick = useCallback((event) => {
    if (event.target === event.currentTarget) {
      closeModal();
    }
  }, [closeModal]);

  return {
    // State
    isOpen,
    currentCat,

    // Actions
    openModal,
    closeModal,
    handleBackdropClick
  };
};