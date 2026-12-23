import { FileUpload } from "@pix-ui/react";

export default function Example() {
  return <FileUpload compact multiple={false} title="Drop a CSV of test cases" buttonLabel="Choose a file" accept=".csv" hint="One question and one expected answer per row" style={{ width: "100%", maxWidth: 520 }} onAdd={() => {}} />;
}
