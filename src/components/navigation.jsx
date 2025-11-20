import React from 'react'
import logo from '.././assets/LogoTitle.png';
import { Link } from 'react-router-dom';

export default function Nav() {
  return (
    <div className='w-full h-29 pb-1 bg-[#532C28] flex justify-between items-center'>
        <img className='h-full w-fit' src={logo}/>
        <div className='flex justify-center items-center mt-5 gap-15 mr-4'>
            <Link to="/" className='navigationText'>Home</Link>
            <Link to="/news" className='navigationText'>News</Link>
            <Link to="/settings" className='navigationText'>Settings</Link>
        </div>
   </div>        
  )
}
