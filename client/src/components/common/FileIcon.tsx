import {
  File,
  FileArchive,
  FileImage,
  FileSpreadsheet,
  FileText,
  Presentation,
} from 'lucide-react';

interface FileIconProps {
  extension: string;
  className?: string;
}

export function FileIcon({ extension, className }: FileIconProps) {
  const ext = extension.toLowerCase();

  if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
    return <FileImage className={className} />;
  }
  if (['xls', 'xlsx', 'csv'].includes(ext)) {
    return <FileSpreadsheet className={className} />;
  }
  if (['ppt', 'pptx'].includes(ext)) {
    return <Presentation className={className} />;
  }
  if (ext === 'zip') {
    return <FileArchive className={className} />;
  }
  if (['pdf', 'txt', 'doc', 'docx'].includes(ext)) {
    return <FileText className={className} />;
  }
  return <File className={className} />;
}
