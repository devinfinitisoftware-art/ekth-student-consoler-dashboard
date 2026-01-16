import { toast } from 'react-toastify';

export const toastConfig: any = {
  position: "top-right",
  autoClose: 5000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  progress: undefined,
};

export const showSuccessToast = (message: any) => {
  toast.success(message, toastConfig);
};

export const showErrorToast = (message: any) => {
  toast.error(message, toastConfig);
};

export const showInfoToast = (message: any) => {
  toast.info(message, toastConfig);
};

export const showWarningToast = (message: any) => {
  toast.warn(message, toastConfig);
};