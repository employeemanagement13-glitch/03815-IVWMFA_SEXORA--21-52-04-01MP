import Image from "next/image";

/** The logo, with its white-lettered version for the dark theme. */
export default function BrandLogo({ className = "h-9 w-auto", priority = false }: { className?: string; priority?: boolean }) {
  return (
    <>
      <Image src="/Aroxes Logo.png" alt="Aroxes Group" width={160} height={50} priority={priority} className={`${className} object-contain dark:hidden`} />
      <Image src="/Aroxes_Logo_Transparent_White_Text.png" alt="Aroxes Group" width={160} height={50} className={`${className} hidden object-contain dark:block`} />
    </>
  );
}
