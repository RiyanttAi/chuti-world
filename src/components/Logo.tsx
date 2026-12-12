import Image from 'next/image';
import Link from 'next/link';

/** Replace /public/logo.png to change the logo everywhere. */
export function Logo({ width = 120, priority = false }: { width?: number; priority?: boolean }) {
  return (
    <Link href="/" aria-label="CHUTI WORLD – home" className="inline-block">
      <Image src="/logo.png" alt="CHUTI WORLD – Little Hand, Big Smile" width={width} height={Math.round((width * 240) / 428)} priority={priority} />
    </Link>
  );
}
