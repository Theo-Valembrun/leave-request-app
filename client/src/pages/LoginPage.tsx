import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { LogIn, Building2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button, Input, Card, CardContent } from '@/components/ui';
import { useAuthStore, usePreferencesStore, useTranslation } from '@/stores';

// ============================================================================
// ZOD SCHEMA - Supports Email OR Matricule login
// ============================================================================

const loginSchema = z.object({
  identifier: z.string().min(1, 'required'), // Email OR Matricule
  password: z.string().min(1, 'required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

// ============================================================================
// LOGIN PAGE COMPONENT
// ============================================================================

export function LoginPage() {
  const navigate = useNavigate();
  const t = useTranslation();
  const { language, setLanguage } = usePreferencesStore();
  const { login, isLoading, error, clearError } = useAuthStore();
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: '',
      password: '',
    },
  });

  const getErrorMessage = (error: { message?: string } | undefined): string | undefined => {
    if (!error?.message) return undefined;
    const key = error.message as keyof typeof t;
    const translation = t[key];
    // Handle cases where translation might be an object or a string
    if (typeof translation === 'string') {
      return translation;
    }
    return error.message;
  };

  const onSubmit = async (data: LoginFormData) => {
    clearError();
    try {
      await login(data.identifier, data.password);
      toast.success(
        language === 'fr' ? 'Connexion réussie!' : 'Login successful!',
        { description: language === 'fr' ? 'Bienvenue!' : 'Welcome!' }
      );
      navigate('/dashboard');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      toast.error(
        language === 'fr' ? 'Échec de connexion' : 'Login failed',
        {
          description: errorMessage || (language === 'fr'
            ? 'Vérifiez vos identifiants'
            : 'Check your credentials'),
        }
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-red-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Language Toggle */}
      <div className="absolute right-4 top-4">
        <button
          onClick={() => setLanguage(language === 'fr' ? 'en' : 'fr')}
          className="rounded-lg bg-white/80 px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm backdrop-blur transition hover:bg-white dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          {language === 'fr' ? '🇬🇧 English' : '🇭🇹 Français'}
        </button>
      </div>

      <div className="flex min-h-screen items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Logo & Header */}
          <div className="mb-8 text-center">
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
              className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-[#C8102E] shadow-lg"
            >
              <Building2 className="h-8 w-8 text-white" />
            </motion.div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {language === 'fr' ? 'Gestion des Congés' : 'Leave Management'}
            </h1>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              Techie Theo
            </p>
          </div>

          {/* Login Card */}
          <Card className="border-0 shadow-xl">
            <CardContent className="p-8">
              {/* Error Display */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-400"
                >
                  {error}
                </motion.div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Identifier (Email or Matricule) */}
                <div>
                  <Input
                    type="text"
                    label={language === 'fr' ? 'Email ou Matricule' : 'Email or Employee ID'}
                    placeholder={language === 'fr' ? 'jean@example.com ou EMP-2024-001' : 'jean@example.com or EMP-2024-001'}
                    {...register('identifier')}
                    error={getErrorMessage(errors.identifier)}
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    {language === 'fr' 
                      ? 'Utilisez votre adresse email ou votre numéro de matricule'
                      : 'Use your email address or employee ID'}
                  </p>
                </div>

                {/* Password */}
                <div>
                  <Input
                    type="password"
                    label={language === 'fr' ? 'Mot de passe' : 'Password'}
                    placeholder="••••••••"
                    {...register('password')}
                    error={getErrorMessage(errors.password)}
                  />
                </div>

                {/* Remember & Forgot */}
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
                    />
                    {language === 'fr' ? 'Se souvenir de moi' : 'Remember me'}
                  </label>
                  <a
                    href="#"
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    {language === 'fr' ? 'Mot de passe oublié?' : 'Forgot password?'}
                  </a>
                </div>

                {/* Submit */}
                <Button
                  type="submit"
                  className="w-full gap-2"
                  size="lg"
                  isLoading={isSubmitting || isLoading}
                >
                  <LogIn className="h-5 w-5" />
                  {language === 'fr' ? 'Se connecter' : 'Sign in'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

export default LoginPage;
