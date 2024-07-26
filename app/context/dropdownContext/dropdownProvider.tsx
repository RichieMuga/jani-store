'use client';

import React, { ReactNode, useReducer } from 'react';
import { DropdownContext } from './dropdownContext';
import { DropdownReducer, initialState } from './dropdownReducer';

export const DropdownProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(DropdownReducer, initialState);

  return (
    <DropdownContext.Provider value={{ state, dispatch }}>
      {children}
    </DropdownContext.Provider>
  );
};

