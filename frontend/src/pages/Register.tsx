import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useForm } from 'react-hook-form';
import { Mail, Lock, User, Info, Camera, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export const Register: React.FC = () => {
  const { register: registerAction, user } = useAuth();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Redirect if already logged in
  React.useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      username: '',
      email: '',
      password: '',
      bio: '',
    },
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setErrorMsg('Image size should be less than 2MB');
        return;
      }
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (values: any) => {
    setErrorMsg('');
    setSubmitting(true);

    const formData = new FormData();
    formData.append('username', values.username);
    formData.append('email', values.email);
    formData.append('password', values.password);
    formData.append('bio', values.bio);
    if (selectedFile) {
      formData.append('profileImage', selectedFile);
    }

    try {
      await registerAction(formData);
      navigate('/dashboard');
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12 sm:px-6 lg:px-8 bg-gradient-to-tr from-secondary/30 via-background to-secondary/30">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md space-y-6 rounded-2xl border border-border bg-card/65 p-8 shadow-xl backdrop-blur-md glass"
      >
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground font-display">
            Create Account
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary hover:opacity-80">
              Sign In
            </Link>
          </p>
        </div>

        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 rounded-lg bg-destructive/10 p-4 text-sm text-destructive"
          >
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{errorMsg}</span>
          </motion.div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Profile Image Upload with Preview */}
          <div className="flex flex-col items-center justify-center gap-3">
            <div className="relative group">
              <div className="h-24 w-24 overflow-hidden rounded-full border-2 border-primary bg-secondary flex items-center justify-center">
                {imagePreview ? (
                  <img src={imagePreview} alt="Avatar Preview" className="h-full w-full object-cover" />
                ) : (
                  <User className="h-12 w-12 text-muted-foreground" />
                )}
              </div>
              <label
                htmlFor="avatar-upload"
                className="absolute bottom-0 right-0 rounded-full bg-primary p-2 text-primary-foreground cursor-pointer shadow-md hover:scale-105 transition-transform"
              >
                <Camera className="h-4 w-4" />
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>
            <span className="text-xs text-muted-foreground">Upload profile avatar (Max 2MB)</span>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="username" className="text-xs font-semibold text-muted-foreground uppercase">
                Username
              </label>
              <div className="relative mt-1">
                <input
                  id="username"
                  type="text"
                  required
                  {...register('username', {
                    required: 'Username is required',
                    minLength: {
                      value: 3,
                      message: 'Username must be at least 3 characters',
                    },
                  })}
                  placeholder="johndoe"
                  className={`w-full rounded-xl border bg-background/55 py-2.5 pl-10 pr-4 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary ${
                    errors.username ? 'border-destructive' : 'border-border'
                  }`}
                />
                <User className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
              </div>
              {errors.username && (
                <p className="mt-1 text-xs text-destructive">{errors.username.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="text-xs font-semibold text-muted-foreground uppercase">
                Email Address
              </label>
              <div className="relative mt-1">
                <input
                  id="email"
                  type="email"
                  required
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address',
                    },
                  })}
                  placeholder="john@example.com"
                  className={`w-full rounded-xl border bg-background/55 py-2.5 pl-10 pr-4 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary ${
                    errors.email ? 'border-destructive' : 'border-border'
                  }`}
                />
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="text-xs font-semibold text-muted-foreground uppercase">
                Password
              </label>
              <div className="relative mt-1">
                <input
                  id="password"
                  type="password"
                  required
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters',
                    },
                  })}
                  placeholder="••••••••"
                  className={`w-full rounded-xl border bg-background/55 py-2.5 pl-10 pr-4 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary ${
                    errors.password ? 'border-destructive' : 'border-border'
                  }`}
                />
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="bio" className="text-xs font-semibold text-muted-foreground uppercase">
                Bio
              </label>
              <div className="relative mt-1">
                <textarea
                  id="bio"
                  rows={2}
                  {...register('bio')}
                  placeholder="A short description about yourself..."
                  className="w-full rounded-xl border border-border bg-background/55 py-2 pl-10 pr-4 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary resize-none"
                />
                <Info className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/95 transition-all shadow-md disabled:opacity-50 mt-4 flex justify-center"
          >
            {submitting ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent"></div>
            ) : (
              'Create Account'
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};
export default Register;
