'use client';

import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useForm } from 'react-hook-form';
import { zodResolver } from "@hookform/resolvers/zod";
import { UserValidation } from "@/lib/validations/user";
import * as z from 'zod';
import React, { ChangeEvent, useRef, useState } from "react";
import MentionAutocomplete from "@/components/shared/MentionAutocomplete";
import Image from 'next/image';
import { Textarea } from "@/components/ui/textarea";
import { isBase64Image } from "@/lib/utils";
import { useUploadThing } from '@/lib/uploadthing';
import { updateUser } from "@/lib/actions/user.actions";
import { usePathname, useRouter } from "next/navigation";
import { deleteImgPosts, updateThread } from "@/lib/actions/thread.actions";
import { ThreadEdits } from "@/lib/validations/thread";

interface Props {
    thread: {
        id: string;
        text: string;
        imgPosts?: string;
    },
    btnTitle: string;
}
const ThreadEdit = ({ thread, btnTitle }: Props) => {
    const [files, setFiles] = useState<File[]>([]);
    const { startUpload } = useUploadThing('media');
    const router = useRouter();
    const pathname = usePathname();
    const [mentionQuery, setMentionQuery] = useState('');
    const [showMentions, setShowMentions] = useState(false);
    const [mentionPosition, setMentionPosition] = useState({ top: 0, left: 0 });
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);
    const form = useForm({
        resolver: zodResolver(ThreadEdits),
        defaultValues: {
            text: thread?.text || '',
            imgPosts: thread?.imgPosts || '',
        }
    });

    const handleImage = (e: ChangeEvent<HTMLInputElement>, fieldChange: (value: string) => void) => {
        e.preventDefault();
        const fileReader = new FileReader();

        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            setFiles(Array.from(e.target.files));
            if (!file.type.includes('image')) return;
            fileReader.onload = async (e) => {
                const imageDataUrl = e.target?.result?.toString() || '';
                fieldChange(imageDataUrl);
            }
            fileReader.readAsDataURL(file);
        }
    }
    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>, fieldChange: (value: string) => void) => {
        const value = e.target.value;
        fieldChange(value);

        const textBeforeCursor = value.substring(0, e.target.selectionStart || 0);
        const mentionMatch = textBeforeCursor.match(/@(\w*)$/);
        if (!mentionMatch) {
            setShowMentions(false);
            return;
        }
        // ponytail: dropdown sits under the textarea, not at the caret
        const rect = e.target.getBoundingClientRect();
        setMentionPosition({ top: rect.bottom + 4, left: rect.left });
        setMentionQuery(mentionMatch[1]);
        setShowMentions(true);
    }
    const handleMentionSelect = (username: string) => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const cursor = textarea.selectionStart || 0;
        const mentionMatch = textarea.value.substring(0, cursor).match(/@(\w*)$/);
        if (mentionMatch) {
            const start = cursor - mentionMatch[1].length;
            form.setValue('text', textarea.value.substring(0, start) + username + textarea.value.substring(cursor));
            setTimeout(() => {
                textarea.focus();
                textarea.setSelectionRange(start + username.length, start + username.length);
            }, 0);
        }
        setShowMentions(false);
    }
    const deleteImage = async () => {
        if (thread.id && thread.imgPosts) {
            await deleteImgPosts(thread.id, thread.imgPosts || '');
            form.setValue('imgPosts', '');
          }
    }
    const onSubmit = async (values: z.infer<typeof ThreadEdits>) => {


        await updateThread({
            id: thread?.id,
            text: values.text,
            imgPosts: values.imgPosts || '',
            path: pathname,
            author: '',
        });
        if (pathname === `/thread/edit/`) {
            router.back();
        }
        else {
            router.push(`/`);
            router.refresh();
        }
    }


    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-start gap-10">
                {thread.imgPosts ? (
                    <FormField
                        control={form.control}
                        name="imgPosts"
                        render={({ field }) => (
                            <FormItem className='flex items-center gap-4'>
                                <FormLabel className='account-form_image-label'>
                                    {field.value ? (
                                        <Image
                                            src={field.value}
                                            alt='profile photo'
                                            width={650}
                                            height={650}
                                            priority
                                            className='rounded-full object-contain'
                                        />
                                    ) : <Image
                                    src='/assets/profile.svg'
                                    alt='profile photo'
                                    width={96}
                                    height={96}
                                    priority
                                    className='rounded-full object-contain'
                                />}
                                </FormLabel>
                                <FormControl className='flex-1 text-base-semibold text-gray-200'>
                                    <Input
                                        type='file'
                                        accept='image/*'
                                        placeholder='Upload a photo'
                                        className='account-form_image-input'
                                        onChange={(e) => handleImage(e, field.onChange)}
                                    />
                                </FormControl>
                                <Image
                                    src='/assets/delete.svg'
                                    alt='delte'
                                    width={18}
                                    height={18}
                                    className='cursor-pointer object-contain'
                                    onClick={deleteImage}
                                />
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                ):(
                    <FormField
                        control={form.control}
                        name="imgPosts"
                        render={({ field }) => (
                            <FormItem className='flex items-center gap-4'>
                                <FormLabel className='account-form_image-label'>
                                    {field.value ? (
                                        <Image
                                            src={field.value}
                                            alt='profile photo'
                                            width={650}
                                            height={650}
                                            priority
                                            className='rounded-full object-contain'
                                        />
                                    ) : <Image
                                    src='/assets/profile.svg'
                                    alt='profile photo'
                                    width={96}
                                    height={96}
                                    priority
                                    className='rounded-full object-contain'
                                />}
                                </FormLabel>
                                <FormControl className='flex-1 text-base-semibold text-gray-200'>
                                    <Input
                                        type='file'
                                        accept='image/*'
                                        placeholder='Upload a photo'
                                        className='account-form_image-input'
                                        onChange={(e) => handleImage(e, field.onChange)}
                                    />
                                </FormControl>
                                <Image
                                    src='/assets/delete.svg'
                                    alt='delte'
                                    width={18}
                                    height={18}
                                    className='cursor-pointer object-contain'
                                    onClick={deleteImage}
                                />
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                )}
                <FormField
                    control={form.control}
                    name="text"
                    render={({ field }) => (
                        <FormItem className='flex flex-col w-full gap-3'>
                            <FormLabel className='text-base-semibold text-light-2'>
                                Content
                            </FormLabel>
                            <FormControl>
                                <FormControl className='no-focus border border-dark-4 bg-dark-3 text-light-1'>
                                    <Textarea
                                        rows={5}
                                        {...field}
                                        ref={(el) => { field.ref(el); textareaRef.current = el; }}
                                        onChange={(e) => handleTextChange(e, field.onChange)}
                                    />
                                </FormControl>
                            </FormControl>
                            {showMentions && (
                                <MentionAutocomplete
                                    query={mentionQuery}
                                    onSelect={handleMentionSelect}
                                    position={mentionPosition}
                                />
                            )}
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button type="submit" className='bg-primary-500'>Submit</Button>
            </form>
        </Form>
    )
};

export default ThreadEdit;