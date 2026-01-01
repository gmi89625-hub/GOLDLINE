import React, { useState } from 'react';
import axios from 'axios';

export default function Login({ setToken }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const login = async () => {
    try {
      const res = await axios.post('http://localhost:5000/login', { username, password });
      setToken(res.data.token);
    } catch {
      alert('로그인 실패');
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <input placeholder="아이디" value={username} onChange={e => setUsername(e.target.value)} className="p-2 rounded w-full" />
      <input type="password" placeholder="비밀번호" value={password} onChange={e => setPassword(e.target.value)} className="p-2 rounded w-full" />
      <button onClick={login} className="mt-2 px-4 py-2 bg-yellow-400 text-black font-bold rounded hover:bg-black hover:text-yellow-400 border-2 border-yellow-400 transition">로그인</button>
    </div>
  );
}
 