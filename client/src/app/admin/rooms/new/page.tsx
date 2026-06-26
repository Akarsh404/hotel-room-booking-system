import RoomForm from '@/components/admin/RoomForm';

export default function NewRoomPage() {
  return (
    <div className="page-enter">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Create New Room</h1>
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <RoomForm />
      </div>
    </div>
  );
}
