import * as React from "react";
import { Pagination } from "@pix-ui/react";

export default function Example() {
  const [page, setPage] = React.useState(4);
  const [size, setSize] = React.useState(20);
  return <Pagination page={page} onChange={setPage} total={312} pageSize={size} pageSizes={[20, 50, 100]} onPageSizeChange={setSize} itemName="runs" label="Pages of runs" style={{ width: "100%" }} />;
}
