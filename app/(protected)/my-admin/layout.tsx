import AdminNavbar from './_components/AdminNavbar';

type props = {
  children: React.ReactNode;
};

const AdminLayout = ({ children }: props) => {
  return (
    <div className="flex relative max-w-screen px-1 py-1">
      <div className="relative">
        <AdminNavbar />
      </div>

      <div className="flex-1">{children}</div>
    </div>
  );
};

export default AdminLayout;
