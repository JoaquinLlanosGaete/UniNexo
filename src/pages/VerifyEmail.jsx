import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { authApi } from '../services/api';
import AppHeader from '../components/AppHeader';

export default function VerifyEmail() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const [status, setStatus] = useState('loading'); // loading, success, error
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!token) {
            setStatus('error');
            setMessage('No se proporcionó un token de verificación válido en la URL.');
            return;
        }

        authApi.verifyEmail(token)
            .then((res) => {
                setStatus('success');
                setMessage('¡Tu correo ha sido verificado exitosamente!');

                // Actualizamos el usuario en caché si tiene la sesión iniciada
                const userStr = localStorage.getItem('user');
                if (userStr) {
                    const user = JSON.parse(userStr);
                    user.emailVerified = true;
                    localStorage.setItem('user', JSON.stringify(user));
                }
            })
            .catch((err) => {
                setStatus('error');
                setMessage(err.message || 'El enlace de verificación es inválido o ha expirado.');
            });
    }, [token]);

    return (
        <div className="min-h-screen bg-[#f4f4f2] font-sans">
            <AppHeader showSearch={false} />

            <div className="flex flex-col items-center justify-center pt-20 px-4">
                <div className="bg-white p-8 md:p-10 rounded-[32px] shadow-sm border border-gray-100 max-w-md w-full text-center">

                    {status === 'loading' && (
                        <>
                            <div className="w-12 h-12 border-4 border-[#8ab6d6] border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
                            <h2 className="text-xl font-bold text-[#355872]">Verificando correo...</h2>
                        </>
                    )}

                    {status === 'success' && (
                        <>
                            <div className="w-20 h-20 bg-[#d1fae5] text-[#166534] rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h2 className="text-2xl font-bold text-[#355872] mb-3">¡Cuenta verificada!</h2>
                            <p className="text-gray-500 mb-8">{message}</p>
                            <Link to="/" className="inline-flex justify-center items-center w-full bg-[#355872] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#2a465c] transition-colors shadow-md">
                                Ir al inicio
                            </Link>
                        </>
                    )}

                    {status === 'error' && (
                        <>
                            <div className="w-20 h-20 bg-[#fee2e2] text-[#991b1b] rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </div>
                            <h2 className="text-2xl font-bold text-[#355872] mb-3">Error de verificación</h2>
                            <p className="text-gray-500 mb-8">{message}</p>
                            <Link to="/profile" className="inline-flex justify-center items-center w-full bg-[#355872] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#2a465c] transition-colors shadow-md">
                                Ir a mi perfil
                            </Link>
                        </>
                    )}

                </div>
            </div>
        </div>
    );
}