'use client';

import { useState } from 'react';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

export default function CustomPhoneInput() {
  const [phone, setPhone] = useState('');

  return (
    <div className="max-w-sm mx-auto mt-8">
      <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
        Phone Number <span className="text-red">*</span>
      </label>
      <PhoneInput
        country={'ke'} // 'ke' is the country code for Kenya
        value={phone}
        onChange={setPhone}
        containerStyle={{ width: '100%' }}
        inputStyle={{ width: '100%', borderWidth: '1px', borderColor: '#00575D' }}
        inputProps={{
          name: 'phone',
          required: true,
          autoFocus: true,
          placeholder: '712345678',
        }}
      />
    </div>
  );
};
