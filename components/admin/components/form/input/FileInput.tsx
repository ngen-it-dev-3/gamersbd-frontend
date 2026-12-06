import { FC } from "react";

interface FileInputProps {
  className?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const FileInput: FC<FileInputProps> = ({ className, onChange }) => {
  return (
    <input
      type="file"
      className={`focus:border-ring-brand-300 h-11 w-full overflow-hidden rounded-lg border border-admin-gray-300 bg-transparent text-sm text-admin-gray-500 shadow-theme-xs transition-colors file:mr-5 file:border-collapse file:cursor-pointer file:rounded-l-lg file:border-0 file:border-r file:border-solid file:border-admin-gray-200 file:bg-admin-gray-50 file:py-3 file:pl-3.5 file:pr-3 file:text-sm file:text-admin-gray-700 placeholder:text-admin-gray-400 hover:file:bg-admin-gray-100 focus:outline-hidden focus:file:ring-brand-300 dark:border-admin-gray-700 dark:bg-admin-gray-900 dark:text-admin-gray-400 dark:text-admin-white/90 dark:file:border-admin-gray-800 dark:file:bg-admin-white/[0.03] dark:file:text-admin-gray-400 dark:placeholder:text-admin-gray-400 ${className}`}
      onChange={onChange}
    />
  );
};

export default FileInput;
