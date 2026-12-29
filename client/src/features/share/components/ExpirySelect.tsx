import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { EXPIRY_OPTIONS, ExpiryOption } from '@/config/constants';

interface ExpirySelectProps {
  value: ExpiryOption;
  onValueChange: (value: ExpiryOption) => void;
  disabled?: boolean;
}

export function ExpirySelect({
  value,
  onValueChange,
  disabled = false,
}: ExpirySelectProps) {
  const selectedLabel =
    EXPIRY_OPTIONS.find((opt) => opt.value === value)?.label ?? 'Select expiry';

  return (
    <Select
      value={value}
      onValueChange={(val) => {
        if (val) onValueChange(val as ExpiryOption);
      }}
      disabled={disabled}
    >
      <SelectTrigger className="w-full sm:w-40">
        <SelectValue>{selectedLabel}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {EXPIRY_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
