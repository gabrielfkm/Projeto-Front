import SplashScreen from '@/components/splashScreen/splashScreen.module';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

export default function Home() {
  const router = useRouter();
  let isAuth = false;

  useEffect(() => {

    const timerId = setTimeout(() => {
      if (!isAuth) {
        router.push('/login');
      }
    }, 3000);

    return () => clearTimeout(timerId);
  }, [isAuth, router]);

  if (isAuth) {
    return <div>Usuário autenticado</div>;
  }

  return <SplashScreen/>;
}
