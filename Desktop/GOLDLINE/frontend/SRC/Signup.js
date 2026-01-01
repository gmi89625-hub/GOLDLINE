import React, { useState } from 'react';
import axios from 'axios';

export default function Signup({ setToken }) {
  const [form, setForm] = useState({
    username: '',
    password: '',
    fullname: '',
    phone: '',
    telegram: '',
    wallet: ''
  });

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const signup = async () => {
    try {
      const res = await axios.post('http://localhost:5000/signup', form);
      setToken(res.data.token);
    } catch (err) {
      alert(err.response?.data?.error || '회원가입 실패');
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <input name="username" placeholder="아이디" value={form.username} onChange={handleChange} className="p-2 rounded w-full" />
      <input type="password" name="password" placeholder="비밀번호" value={form.password} onChange={handleChange} className="p-2 rounded w-full" />
      <input name="fullname" placeholder="성함" value={form.fullname} onChange={handleChange} className="p-2 rounded w-full" />
      <input name="phone" placeholder="연락처" value={form.phone} onChange={handleChange} className="p-2 rounded w-full" />
      <input name="telegram" placeholder="텔레그램 아이디" value={form.telegram} onChange={handleChange} className="p-2 rounded w-full" />
      <input name="wallet" placeholder="지갑주소" value={form.wallet} onChange={handleChange} className="p-2 rounded w-full" />
      <button onClick={signup} className="mt-2 px-4 py-2 bg-yellow-400 text-black font-bold rounded hover:bg-black hover:text-yellow-400 border-2 border-yellow-400 transition">회원가입</button>
    </div>
  );
}
