import { ModalAction, ModalState } from "./modalContext";

const ModalReducer = (state: ModalState, action: ModalAction): ModalState => {
  switch (action.type) {
    case 'TOGGLE_MODAL':
      return {
        ...state,
        isModalOpen: !state.isModalOpen,
      };
    default:
      return state;
  }
};

export default ModalReducer;