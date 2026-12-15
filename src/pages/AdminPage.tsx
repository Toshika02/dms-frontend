import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({
  username: z.string().min(3, 'Min 3 characters'),
  password: z.string().min(6, 'Min 6 characters'),
});
type F = z.infer<typeof schema>;

export default function AdminPage() {
  const [users, setUsers] = useState<string[]>([]);
  const { register, handleSubmit, reset, formState: { errors } } =
    useForm<F>({ resolver: zodResolver(schema) });

  return (
    <div className="row justify-content-center">
      <div className="col-md-5">
        <h4>Create User</h4>
        <form onSubmit={handleSubmit((v) => { setUsers((u) => [...u, v.username]); reset(); })}>
          <input className="form-control mb-1" placeholder="Username" {...register('username')} />
          <div className="text-danger small mb-2">{errors.username?.message}</div>
          <input type="password" className="form-control mb-1" placeholder="Password" {...register('password')} />
          <div className="text-danger small mb-3">{errors.password?.message}</div>
          <button className="btn btn-primary">Create user</button>
        </form>
        <ul className="list-group mt-3">
          {users.map((u) => <li key={u} className="list-group-item">{u}</li>)}
        </ul>
      </div>
    </div>
  );
}