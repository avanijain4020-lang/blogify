import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { Eye, Edit3, Image, AlertCircle, ArrowLeft, Send } from 'lucide-react';


// Self-contained simple Markdown preview component
const MarkdownPreview: React.FC<{ text: string }> = ({ text }) => {
  if (!text.trim()) return <p className="text-sm text-muted-foreground italic">Nothing to preview yet. Start typing your content!</p>;
  
  const parseMarkdown = (rawText: string) => {
    const lines = rawText.split('\n');
    let inList = false;
    let inCode = false;
    let codeBlockContent: string[] = [];
    const elements: React.ReactNode[] = [];

    lines.forEach((line, idx) => {
      if (line.trim().startsWith('```')) {
        if (inCode) {
          inCode = false;
          elements.push(
            <pre key={`code-${idx}`} className="bg-secondary/70 text-foreground p-4 rounded-lg overflow-x-auto my-4 font-mono text-sm border border-border">
              <code>{codeBlockContent.join('\n')}</code>
            </pre>
          );
          codeBlockContent = [];
        } else {
          inCode = true;
        }
        return;
      }

      if (inCode) {
        codeBlockContent.push(line);
        return;
      }

      if (line.startsWith('# ')) {
        elements.push(<h1 key={idx} className="text-3xl font-extrabold mt-6 mb-3 border-b pb-1 font-display">{line.substring(2)}</h1>);
        return;
      }
      if (line.startsWith('## ')) {
        elements.push(<h2 key={idx} className="text-2xl font-bold mt-5 mb-2 font-display">{line.substring(3)}</h2>);
        return;
      }
      if (line.startsWith('### ')) {
        elements.push(<h3 key={idx} className="text-xl font-semibold mt-4 mb-2 font-display">{line.substring(4)}</h3>);
        return;
      }

      if (line.startsWith('> ')) {
        elements.push(
          <blockquote key={idx} className="border-l-4 border-primary bg-secondary/30 py-1.5 px-3 rounded-r-md italic my-3 text-sm">
            {line.substring(2)}
          </blockquote>
        );
        return;
      }

      if (line.startsWith('- ') || line.startsWith('* ')) {
        if (!inList) inList = true;
        elements.push(<li key={idx} className="ml-5 list-disc text-muted-foreground mb-0.5 text-sm">{line.substring(2)}</li>);
        return;
      }

      if (line.trim() === '') {
        inList = false;
        return;
      }

      inList = false;

      let parsedLine: React.ReactNode = line;
      if (line.includes('**')) {
        const parts = line.split('**');
        parsedLine = parts.map((part, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="font-extrabold text-foreground">{part}</strong> : part);
      }

      elements.push(<p key={idx} className="mb-3 text-muted-foreground leading-relaxed text-sm">{parsedLine}</p>);
    });

    return elements;
  };

  return <div className="markdown-body">{parseMarkdown(text)}</div>;
};

const CATEGORIES = ['Technology', 'Coding', 'Design', 'Marketing', 'Life', 'Business', 'Other'];

export const CreateBlog: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;
  
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'write' | 'preview'>('write');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [useUrlOption, setUseUrlOption] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      category: 'Technology',
      content: '',
    },
  });

  const contentText = watch('content');

  // If in edit mode, fetch existing blog data
  useEffect(() => {
    if (isEditMode) {
      const fetchBlogDetails = async () => {
        try {
          const { data } = await api.get(`/blogs/${id}`);
          
          // Ownership verification
          if (data.author._id !== user?._id && user?.role !== 'admin') {
            navigate('/');
            return;
          }

          setValue('title', data.title);
          setValue('category', data.category);
          setValue('content', data.content);

          if (data.image) {
            if (data.image.startsWith('http') || data.image.startsWith('/uploads/')) {
              setImagePreview(data.image.startsWith('http') ? data.image : `http://localhost:5000${data.image}`);
              setImageUrlInput(data.image);
              setUseUrlOption(true);
            }
          }
        } catch (err: any) {
          console.error(err);
          setErrorMsg('Failed to load blog post for editing');
        }
      };
      fetchBlogDetails();
    }
  }, [id, isEditMode, setValue, user, navigate]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg('Image size must be less than 5MB');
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
    formData.append('title', values.title);
    formData.append('category', values.category);
    formData.append('content', values.content);

    if (useUrlOption) {
      formData.append('image', imageUrlInput.trim());
    } else if (selectedFile) {
      formData.append('image', selectedFile);
    } else if (imagePreview && isEditMode) {
      // Keep existing image if no new file is uploaded
      formData.append('image', imageUrlInput);
    }

    try {
      if (isEditMode) {
        await api.put(`/blogs/${id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        navigate(`/blogs/${id}`);
      } else {
        const { data } = await api.post('/blogs', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        navigate(`/blogs/${data._id}`);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Failed to save blog post');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-10">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Back navigation */}
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground font-display">
            {isEditMode ? 'Edit Blog Post' : 'Create New Post'}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Write your post using Markdown syntax. Add title, cover photo, and choose a category.
          </p>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 rounded-xl bg-destructive/10 p-4 text-sm text-destructive mb-6">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Post Title */}
          <div>
            <label htmlFor="title" className="text-xs font-semibold text-muted-foreground uppercase">
              Blog Title
            </label>
            <input
              id="title"
              type="text"
              required
              {...register('title', { required: 'Title is required' })}
              placeholder="e.g. Mastering React 19 State Management"
              className={`w-full rounded-xl border bg-card py-3 px-4 text-base outline-none mt-1 focus:border-primary focus:ring-1 focus:ring-primary ${
                errors.title ? 'border-destructive' : 'border-border'
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category Select */}
            <div>
              <label htmlFor="category" className="text-xs font-semibold text-muted-foreground uppercase">
                Category
              </label>
              <select
                id="category"
                {...register('category')}
                className="w-full rounded-xl border border-border bg-card py-3 px-4 text-sm outline-none mt-1 focus:border-primary"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Cover Image Choice */}
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase block mb-1">Cover Image Source</span>
              <div className="flex items-center gap-4 bg-secondary/30 rounded-xl p-1.5 border border-border mt-1">
                <button
                  type="button"
                  onClick={() => setUseUrlOption(false)}
                  className={`flex-1 text-center py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    !useUrlOption ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Local Upload
                </button>
                <button
                  type="button"
                  onClick={() => setUseUrlOption(true)}
                  className={`flex-1 text-center py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    useUrlOption ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Image URL
                </button>
              </div>
            </div>
          </div>

          {/* Cover image input details */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <h3 className="text-sm font-bold text-foreground">Cover Image</h3>

            {useUrlOption ? (
              <div>
                <label htmlFor="image-url" className="text-xs font-semibold text-muted-foreground uppercase">
                  Image Web URL
                </label>
                <input
                  id="image-url"
                  type="url"
                  value={imageUrlInput}
                  onChange={(e) => {
                    setImageUrlInput(e.target.value);
                    setImagePreview(e.target.value);
                  }}
                  placeholder="https://example.com/cover-image.jpg"
                  className="w-full rounded-xl border border-border bg-background py-2 px-3 text-sm outline-none mt-1 focus:border-primary"
                />
              </div>
            ) : (
              <div className="flex items-center justify-center w-full">
                <label
                  htmlFor="file-upload"
                  className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-xl cursor-pointer bg-background hover:bg-secondary/20 transition-all"
                >
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Image className="h-8 w-8 text-muted-foreground mb-2" />
                    <p className="text-xs text-muted-foreground">
                      <span className="font-semibold text-primary">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-1">PNG, JPG, JPEG or WEBP (Max 5MB)</p>
                  </div>
                  <input
                    id="file-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            )}

            {imagePreview && (
              <div className="mt-4">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase block mb-1">Image Preview</span>
                <div className="overflow-hidden rounded-xl border border-border max-h-48 aspect-[16/7] bg-secondary flex items-center justify-center">
                  <img
                    src={imagePreview}
                    alt="Cover preview"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=800&auto=format&fit=crop';
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Markdown Content Editor */}
          <div className="border border-border rounded-2xl overflow-hidden bg-card">
            {/* Editor tab switcher */}
            <div className="flex items-center justify-between border-b border-border bg-secondary/30 px-4 py-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('write')}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    activeTab === 'write' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Edit3 className="h-3.5 w-3.5" /> Write
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    activeTab === 'preview' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" /> Preview
                </button>
              </div>
              <span className="text-[10px] text-muted-foreground font-semibold">Markdown Supported</span>
            </div>

            {/* Editor Box */}
            <div className="p-4 min-h-[350px]">
              {activeTab === 'write' ? (
                <textarea
                  id="content"
                  required
                  rows={15}
                  {...register('content', { required: 'Blog content is required' })}
                  placeholder="# Master React 19 State Management&#10;&#10;React 19 introduces several game-changing state management and async transitions hooks. Let's see how they work...&#10;&#10;## 1. The useActionState Hook&#10;&#10;This hook handles form actions easily..."
                  className="w-full bg-transparent text-sm outline-none resize-y min-h-[300px] font-mono leading-relaxed"
                />
              ) : (
                <MarkdownPreview text={contentText} />
              )}
            </div>
            {errors.content && (
              <p className="px-4 pb-4 text-xs text-destructive">{errors.content.message}</p>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-xl border border-border px-5 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/95 disabled:opacity-50 shadow-md"
            >
              {submitting ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent"></div>
              ) : (
                <>
                  <Send className="h-4 w-4" /> {isEditMode ? 'Update Post' : 'Publish Blog'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateBlog;
