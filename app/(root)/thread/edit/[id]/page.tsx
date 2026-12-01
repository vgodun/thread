import React from "react";
import { redirect } from "next/navigation";
import { currentUser } from "@clerk/nextjs";
import { fetchUser } from "@/lib/actions/user.actions";
import { fetchPosts, fetchThreadById } from "@/lib/actions/thread.actions";
import ThreadEdit from "@/components/forms/ThreadEdit";


export default async function page({params}:{params:{id:string}}){
    const user = await currentUser();
    if (!user) return null; // to avoid typescript warnings


    const userInfo = await fetchUser(user.id);
    // if (userInfo?.onboarded) redirect("/");
    const thread=await fetchThreadById(params.id);
    // Only the author may open the edit form (updateThread enforces it too)
    if (!thread?.author?._id || thread.author._id !== userInfo?._id?.toString()) redirect("/");



    const userData={
       id:thread?._id, // sanitizeDocument keeps _id only, there is no virtual id
       text:thread?.text,
       imgPosts:thread.imgPosts,
    }
    
    return (
        <main className='mx-auto flex max-w-3xl flex-col justify-start px-10 py-20'>
            <h1 className='head-text'>Edit</h1>
            <p className='mt-3 text-base-regular text-light-2'>Complete your profile not to use Threads</p>

            <section className='mt-9 bg-dark-2 p-10'>
                <ThreadEdit thread={userData} btnTitle="Edit"/>
            </section>
        </main>
    )
}