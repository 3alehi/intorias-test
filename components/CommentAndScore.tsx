import { getMyComments } from '@/utils/api/getMyComments'
import React from 'react'

export default function CommentAndScore() {
    getMyComments()
    .then(res =>{
        console.log(res);
        
    })
  return (
    <div>CommentAndScore</div>
  )
}
