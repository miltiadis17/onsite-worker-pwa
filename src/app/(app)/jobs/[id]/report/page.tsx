export default function ReportPage({ params }: { params: { id: string } }) {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Create Report</h1>
      <p className="text-muted-foreground">Job ID: {params.id}</p>
    </div>
  );
}
