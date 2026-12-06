import { DataTable } from '@wovenui/react/components/data-table';

const COLUMNS = [
  { name: 'الاسم', valuePath: 'displayName', width: 200, isFixed: 'left' },
  { name: 'البريد', valuePath: 'email', width: 220 },
  { name: 'الهاتف', valuePath: 'phone', width: 180 },
  { name: 'الشركة', valuePath: 'company.name', width: 200 },
];

const ROWS = [
  {
    id: 'r-1',
    displayName: 'أحمد بن سعيد',
    email: 'ahmed@example.com',
    phone: '+966 50 111 2233',
    company: { name: 'شركة الرشيدي للعقارات' },
  },
  {
    id: 'r-2',
    displayName: 'فاطمة عبد الله',
    email: 'fatima@example.com',
    phone: '+966 50 222 3344',
    company: { name: 'مؤسسة النور' },
  },
];

export default function RtlExample() {
  return <DataTable columns={COLUMNS} rows={ROWS} pinColumns dir="rtl" />;
}
