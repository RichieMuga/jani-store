'use client';

import { createContext } from 'react';
import { DropdownState, DropdownAction, initialState } from './dropdownReducer';

export const DropdownContext = createContext<{
  state: DropdownState;
  dispatch: React.Dispatch<DropdownAction>;
}>({
  state: initialState,
  dispatch: () => {}
});

