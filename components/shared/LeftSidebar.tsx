"use client";
import { sidebarLinks } from '@/constants';
import Link from "next/link";
import Image from 'next/image';
import { usePathname, useRouter } from "next/navigation";
import { SignOutButton, SignedIn,useAuth  } from "@clerk/nextjs";
        
const LeftSidebar = () => {
    const router = useRouter();
    const pathname = usePathname();
    const { userId } = useAuth();
    return (
        <section className='custom-scrollbar leftsidebar'>
            <div className='flex w-full flex-1 flex-col gap-6 px-6'>
                {sidebarLinks.map((link) => {
                    const isActive =
                        (pathname.includes(link.route) && link.route.length > 1) ||
                        pathname === link.route;

                    // Don't mutate the shared sidebarLinks constant (it used to leave "/profile/null" behind)
                    const href = link.route === "/profile"
                        ? (userId ? `/profile/${userId}` : "/sign-in")
                        : link.route;

                    return (
                        <Link
                            href={href}
                            key={link.label}
                            className={`leftsidebar_link ${isActive && "bg-primary-500 "}`}
                        >
                            <Image
                                src={link.imgURL}
                                alt={link.label}
                                width={24}
                                height={24}
                            />

                            <p className='text-light-1 max-lg:hidden'>{link.label}</p>
                        </Link>
                    );
                })}
            </div>

            <div className='mt-10 px-6'>
                {!userId && (
                    <Link href='/sign-in' className='flex cursor-pointer gap-4 p-4'>
                        <Image
                            src='/assets/login.svg'
                            alt='login'
                            width={24}
                            height={24}
                        />
                        <p className='text-light-2 max-lg:hidden'>SignIn/SignUp</p>
                    </Link>
                )}
                <SignedIn>                
                    <SignOutButton signOutCallback={() => router.push("/")}>
                        <div className='flex cursor-pointer gap-4 p-4'>
                            <Image
                                src='/assets/logout.svg'
                                alt='logout'
                                width={24}
                                height={24}
                            />

                            <p className='text-light-2 max-lg:hidden'>Logout</p>
                        </div>
                    </SignOutButton>
                </SignedIn>
            </div>
        </section>
    );
};

export default LeftSidebar;