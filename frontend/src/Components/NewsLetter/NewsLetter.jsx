import React from 'react'
import './NewsLetter.css'

const NewsLetter = () => {
  return (
    <div className='newsletter'>
        <h1>Get Exclusive Offers!</h1>
        <p>Subscribe to our newsletter and get exclusive deals and offers!</p>
        <div>
            <input type="email" placeholder='Enter your email' />
            <button>Subscribe</button>
        </div>

    </div>
  )
}

export default NewsLetter

