import { DatePicker } from "@pix-ui/react";

export default function Example() {
  return <DatePicker inline label="First run" today="2026-12-23" min="2026-12-23" defaultValue="2027-01-04" weekStart={1} />;
}
