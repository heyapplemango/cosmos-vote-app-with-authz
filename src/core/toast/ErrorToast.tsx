interface ErrorToastProps {
  message: string;
  log?: string;
}
const ErrorToast = ({ message, log }: ErrorToastProps) => {
  return (
    <div className="flex flex-col text-[#da2020]">
      {message}
      {log && <div className="text-xs text-gray-900">{log}</div>}
    </div>
  );
};
export default ErrorToast;
