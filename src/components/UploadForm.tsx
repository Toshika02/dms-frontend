import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { uploadFormSchema, type UploadForm as UploadValues } from '../schemas';
import { MAJOR_HEADS, MINOR_HEADS, type MajorHead } from '../utils/constants';
import TagInput from './TagInput';
import { useUpload } from '../hooks/useDocuments';
import FileDrop from './FileDrop';

export default function UploadForm() {
  const upload = useUpload();
  const { register, control, handleSubmit, watch, setValue, reset, formState: { errors } } =
    useForm<UploadValues>({
      resolver: zodResolver(uploadFormSchema),
      defaultValues: { tags: [], document_remarks: '', minor_head: '' },
    });

  const major = watch('major_head') as MajorHead | undefined;
  const minors = major ? MINOR_HEADS[major] : [];

  const onSubmit = (v: UploadValues) =>
    upload.mutate(v, { onSuccess: () => reset({ tags: [], document_remarks: '', minor_head: '' }) });

  return (
  <form onSubmit={handleSubmit(onSubmit)} className="surface">
    <div className="row g-3">
      <div className="col-md-4">
        <label className="form-label">Document date</label>
        <input type="date" className="form-control" {...register('document_date')} />
        <div className="text-danger small">{errors.document_date?.message}</div>
      </div>
      <div className="col-md-4 col-6">
        <label className="form-label">Category</label>
        <select className="form-select" {...register('major_head', { onChange: () => setValue('minor_head', '') })}>
          <option value="">Select…</option>
          {MAJOR_HEADS.map((m) => <option key={m}>{m}</option>)}
        </select>
        <div className="text-danger small">{errors.major_head?.message}</div>
      </div>
      <div className="col-md-4 col-6">
        <label className="form-label">{major === 'Professional' ? 'Department' : 'Name'}</label>
        <select className="form-select" disabled={!major} {...register('minor_head')}>
          <option value="">Select…</option>
          {minors.map((m) => <option key={m}>{m}</option>)}
        </select>
        <div className="text-danger small">{errors.minor_head?.message}</div>
      </div>

      <div className="col-12">
        <label className="form-label">Tags</label>
        <Controller control={control} name="tags"
          render={({ field }) => <TagInput value={field.value} onChange={field.onChange} />} />
      </div>

      <div className="col-12">
        <label className="form-label">Remarks</label>
        <textarea className="form-control" rows={2} placeholder="Optional notes…" {...register('document_remarks')} />
      </div>

      <div className="col-12">
        <label className="form-label">File</label>
        <Controller control={control} name="file"
          render={({ field }) => <FileDrop file={field.value} onChange={field.onChange} />} />
        <div className="text-danger small mt-1">{errors.file?.message as string}</div>
      </div>
    </div>

    {upload.isError && <div className="alert alert-danger mt-3 py-2 small">Upload failed. Your list was rolled back.</div>}
    {upload.isSuccess && <div className="alert alert-success mt-3 py-2 small">Uploaded successfully.</div>}

    <div className="d-grid d-md-flex justify-content-md-end mt-4">
      <button className="btn btn-primary px-4" disabled={upload.isPending}>
        {upload.isPending ? <><span className="spinner-border spinner-border-sm me-2" />Uploading…</> : <><i className="bi bi-upload me-2" />Upload</>}
      </button>
    </div>
  </form>
);
}