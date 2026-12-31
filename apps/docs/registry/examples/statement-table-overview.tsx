import { StatementTable } from "@pix-ui/react";

export default function Example() {
  return (
    <StatementTable caption="Profit and loss" style={{ width: "100%" }}
      columns={[{ key: "oct", label: "Oct" }, { key: "nov", label: "Nov" }, { key: "dec", label: "Dec" }]}
      rows={[
        { label: "Revenue", hideWhenOpen: true, values: [283345, 298491, 268084], children: [
          { label: "Product sales", values: [160735, 161989, 122575] }, { label: "Wholesale", values: [98642, 111195, 120822] }, { label: "Memberships", values: [23968, 25307, 24687] },
          { label: "Total revenue", values: [283345, 298491, 268084], total: true },
        ] },
        { label: "Cost of goods", hideWhenOpen: true, values: [55005, 65093, 88719], children: [
          { label: "Clay and glaze", values: [34441, 46997, 47661] }, { label: "Shipping", values: [20564, 18096, 41058] },
          { label: "Total cost of goods", values: [55005, 65093, 88719], total: true },
        ] },
        { label: "Kilns sold or written off", values: [0, -2150, -2150] },
        { label: "Gross profit", values: [228340, 231248, 177215], total: true },
      ]} />
  );
}
