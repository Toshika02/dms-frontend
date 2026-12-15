export const makeMockDocs = (n = 5000) =>
  Array.from({ length: n }, (_, i) => ({
    row_id: String(i + 1),
    major_head: i % 2 ? 'Professional' : 'Personal',
    minor_head: i % 2 ? ['HR', 'IT', 'Accounts', 'Finance'][i % 4] : ['John', 'Tom', 'Emily'][i % 3],
    document_date: '12-02-2024',
    document_remarks: `Mock document ${i + 1}`,
    uploaded_by: 'demo',
    file_url: '',
    tags: [{ tag_name: `tag${i % 10}` }],
  }));