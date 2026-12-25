import { useUITheme } from "../../../ui-theme";
interface EnterpriseCheckboxProps {
  checked: boolean; onChange: () => void; className?: string; indeterminate?: boolean; label?: string;
}
export default function EnterpriseCheckbox({ checked, onChange, className = "", indeterminate = false, label = "Select row" }: EnterpriseCheckboxProps) {
  const theme = useUITheme();
  return <input type="checkbox" aria-label={label} title={label} checked={checked} onChange={onChange}
    ref={input => { if (input) input.indeterminate = indeterminate; }}
    className={`${theme ? "ui-checkbox" : "h-5 w-5 rounded accent-blue-600 cursor-pointer focus-visible:outline focus-visible:outline-2"} ${className}`} />;
}
