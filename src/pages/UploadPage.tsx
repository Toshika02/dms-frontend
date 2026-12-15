import UploadForm from '../components/UploadForm';
export default function UploadPage() {
  return (
    <>
      <h1 className="page-title">Upload document</h1>
      <p className="page-sub">Add a file, categorize it and tag it for easy search.</p>
      <UploadForm />
    </>
  );
}