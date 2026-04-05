import { db } from '@/lib/db';
import { TaskPanel } from '@/components/TaskPanel';
import { AssetViewer } from '@/components/AssetViewer';

export default async function TaskPage({ params }: { params: { taskId: string } }) {
  // In a real system, we select from leads, studios, and contacts.
  // For MVP UI visualization we mock fallback data inside components if DB lookup fails/is empty.
  let taskData = null;

  try {
      // Simulate real query pattern according to engineering handbook:
      const taskRes = await db.query(`
          SELECT l.*, s.name as studio_name, s.estimated_mrr, s.detected_software, c.full_name as contact_name, c.title as contact_title
          FROM leads l
          JOIN studios s ON l.studio_id = s.id
          JOIN contacts c ON l.contact_id = c.id
          WHERE l.id = $1
      `, [params.taskId]);

      if (taskRes.rows.length > 0) {
          taskData = taskRes.rows[0];
      }
  } catch (err) {
      console.warn("DB connection failed or table missing, using visual fallback MVP mode.", err);
  }

  // The UI is split into fixed task data and interactive agent asset views
  return (
    <div className="grid grid-cols-[380px_1fr] h-full overflow-hidden bg-black">
      <TaskPanel task={taskData} />
      <AssetViewer assets={taskData} taskId={params.taskId} />
    </div>
  );
}
