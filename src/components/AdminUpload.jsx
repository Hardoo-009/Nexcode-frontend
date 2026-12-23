import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import axios from 'axios';
import { toast } from 'sonner';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Film,
  Loader2,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import AdminShell from './admin/AdminShell';
import axiosClient from '../utils/axiosClient';

const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024; // 100 MB

function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

function formatDuration(seconds) {
  const total = Number(seconds) || 0;
  const mins = Math.floor(total / 60);
  const secs = Math.floor(total % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function AdminUpload() {
  const { problemId } = useParams();
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedVideo, setUploadedVideo] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const previewUrl = useMemo(
    () => (selectedFile ? URL.createObjectURL(selectedFile) : null),
    [selectedFile],
  );

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const validateAndSelectFile = (file) => {
    if (!file) return;
    setErrorMsg(null);
    setUploadedVideo(null);

    if (!file.type.startsWith('video/')) {
      setErrorMsg('Please select a valid video file (.mp4, .webm, or .mov).');
      return;
    }

    setSelectedFile(file);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    if (uploading) return;
    const dropped = event.dataTransfer?.files?.[0];
    validateAndSelectFile(dropped);
  };

  const isOverLimit =
    selectedFile && selectedFile.size > MAX_FILE_SIZE_BYTES;

  const handleUpload = async (event) => {
    event.preventDefault();

    if (!selectedFile) {
      setErrorMsg('Please select a video file first.');
      return;
    }

    if (!selectedFile.type.startsWith('video/')) {
      setErrorMsg('Please select a valid video file.');
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
      setErrorMsg('File size must be less than 100 MB (Cloudinary limit).');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setErrorMsg(null);

    try {
      // Step 1: Get upload signature from backend
      const signatureResponse = await axiosClient.get(
        `/video/create/${problemId}`,
      );
      const { signature, timestamp, public_id, api_key, upload_url } =
        signatureResponse.data;

      // Step 2: Create FormData for Cloudinary upload
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('signature', signature);
      formData.append('timestamp', timestamp);
      formData.append('public_id', public_id);
      formData.append('api_key', api_key);

      // Step 3: Upload directly to Cloudinary
      const uploadResponse = await axios.post(upload_url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (!progressEvent.total) return;
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total,
          );
          setUploadProgress(progress);
        },
      });

      const cloudinaryResult = uploadResponse.data;

      // Step 4: Save video metadata to backend
      const metadataResponse = await axiosClient.post('/video/save', {
        problemId,
        cloudinaryPublicId: cloudinaryResult.public_id,
        secureUrl: cloudinaryResult.secure_url,
        duration: cloudinaryResult.duration,
      });

      setUploadedVideo(metadataResponse.data.videoSolution);
      toast.success('Video editorial uploaded');
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      console.error('Upload error:', err);
      const errMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Upload failed. Please try again.';
      toast.error(errMessage);
      setErrorMsg(errMessage);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <AdminShell
      backTo="/admin/video"
      backLabel="Video Editorials"
      breadcrumb="Upload Video"
    >
      <div className="mx-auto max-w-[620px]">
        {/* Header */}
        <div className="mb-6">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-accent)]">
            Cloudinary Editorial
          </p>
          <h1 className="mt-1.5 font-display text-[26px] font-semibold leading-[1.15] tracking-[-0.025em] text-[var(--lp-text)] sm:text-[30px]">
            Upload Video
          </h1>
          <p className="mt-1 font-sans text-[14px] text-[var(--lp-text-secondary)]">
            Attach a walkthrough video (.mp4, .webm, or .mov up to 100 MB) to
            this problem.
          </p>
        </div>

        {/* Main Card */}
        <div className="admin-card rounded-[12px] p-5 sm:p-6">
          <form onSubmit={handleUpload} className="space-y-5">
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*,.mp4,.webm,.mov"
              disabled={uploading}
              onChange={(event) =>
                validateAndSelectFile(event.target.files?.[0])
              }
              className="sr-only"
              aria-label="Choose video file"
            />

            {!selectedFile ? (
              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  if (!uploading) fileInputRef.current?.click();
                }}
                onKeyDown={(event) => {
                  if (
                    (event.key === 'Enter' || event.key === ' ') &&
                    !uploading
                  ) {
                    event.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(event) => {
                  event.preventDefault();
                  if (!uploading) setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-[10px] border border-dashed px-6 py-12 text-center transition-colors duration-150 ${
                  isDragging
                    ? 'border-[var(--lp-accent)] bg-[color-mix(in_srgb,var(--lp-accent)_8%,var(--lp-surface-input))]'
                    : 'border-[var(--lp-border-hover)] bg-[var(--lp-surface-input)] hover:border-[var(--lp-accent)]'
                }`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-accent)]">
                  <UploadCloud className="h-5 w-5" aria-hidden="true" />
                </div>

                <p className="mt-4 font-sans text-[14.5px] font-medium text-[var(--lp-text)]">
                  Drop your video file here, or{' '}
                  <span className="underline decoration-[var(--lp-accent)] underline-offset-4">
                    browse
                  </span>
                </p>
                <p className="mt-1 font-sans text-xs text-[var(--lp-text-muted)]">
                  MP4, WebM, or MOV &middot; Maximum 100 MB
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Selected File Summary */}
                <div className="flex items-start justify-between gap-3 rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] p-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-accent)]">
                      <Film className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-sans text-sm font-medium text-[var(--lp-text)]">
                        {selectedFile.name}
                      </p>
                      <p className="mt-0.5 font-mono text-xs tabular-nums text-[var(--lp-text-secondary)]">
                        {formatFileSize(selectedFile.size)}
                      </p>
                    </div>
                  </div>

                  {!uploading && (
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex h-8 cursor-pointer items-center rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-2.5 font-sans text-xs font-medium text-[var(--lp-text)] hover:border-[var(--lp-border-hover)]"
                      >
                        Change
                      </button>
                      <button
                        type="button"
                        onClick={handleClearFile}
                        aria-label="Remove selected file"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-text-muted)] hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-danger)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>

                {/* 100 MB Size Warning */}
                {isOverLimit && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-[9px] border px-3.5 py-2.5 font-sans text-xs"
                    style={{
                      backgroundColor:
                        'color-mix(in srgb, var(--lp-warning) 10%, var(--lp-surface-input))',
                      borderColor:
                        'color-mix(in srgb, var(--lp-warning) 32%, transparent)',
                      color: 'var(--lp-warning)',
                    }}
                  >
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-[var(--lp-text)]">
                      This file exceeds the 100 MB Cloudinary limit. Please
                      compress or choose a smaller video.
                    </span>
                  </div>
                )}

                {/* Local Video Preview */}
                {previewUrl && (
                  <div className="overflow-hidden rounded-[10px] border border-[var(--lp-border)] bg-black">
                    <video
                      src={previewUrl}
                      controls
                      preload="metadata"
                      className="aspect-video w-full"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Upload Progress */}
            {uploading && (
              <div className="space-y-2 rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] p-4">
                <div className="flex items-center justify-between font-sans text-xs">
                  <span className="font-medium text-[var(--lp-text)]">
                    Uploading to Cloudinary...
                  </span>
                  <span className="font-mono tabular-nums text-[var(--lp-text-secondary)]">
                    {uploadProgress}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--lp-surface-elevated)]">
                  <div
                    className="h-full rounded-full bg-[var(--lp-accent)] transition-[width] duration-200 ease-out"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Error Banner */}
            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-[10px] border px-3.5 py-3 font-sans text-[13px]"
                style={{
                  backgroundColor:
                    'color-mix(in srgb, var(--lp-danger) 10%, var(--lp-surface-input))',
                  borderColor:
                    'color-mix(in srgb, var(--lp-danger) 30%, transparent)',
                  color: 'var(--lp-danger)',
                }}
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span className="text-[var(--lp-text)]">{errorMsg}</span>
              </div>
            )}

            {/* Success State */}
            {uploadedVideo && (
              <div
                role="status"
                className="rounded-[10px] border p-4"
                style={{
                  backgroundColor:
                    'color-mix(in srgb, var(--lp-success) 10%, var(--lp-surface-input))',
                  borderColor:
                    'color-mix(in srgb, var(--lp-success) 30%, transparent)',
                }}
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--lp-success)]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <h2 className="font-sans text-sm font-semibold text-[var(--lp-text)]">
                      Upload successful
                    </h2>
                    <p className="mt-1 font-mono text-xs tabular-nums text-[var(--lp-text-secondary)]">
                      Duration: {formatDuration(uploadedVideo.duration)}{' '}
                      &middot;{' '}
                      <span className="font-sans">
                        {new Date(uploadedVideo.uploadedAt).toLocaleString()}
                      </span>
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Link
                        to="/admin/video"
                        className="inline-flex h-8 items-center rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 font-sans text-xs font-medium text-[var(--lp-text)] hover:border-[var(--lp-border-hover)]"
                      >
                        Back to Video Editorials
                      </Link>
                      <Link
                        to={`/problem/${problemId}`}
                        className="inline-flex h-8 items-center gap-1 rounded-[7px] bg-[var(--lp-accent)] px-3 font-sans text-xs font-semibold text-[var(--lp-accent-fg)] hover:opacity-90"
                      >
                        <span>View Problem</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Row */}
            <div className="flex items-center justify-end gap-2.5 border-t border-[var(--lp-border)] pt-4">
              <Link
                to="/admin/video"
                className="inline-flex h-9 items-center justify-center rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 font-sans text-xs font-medium text-[var(--lp-text)] hover:border-[var(--lp-border-hover)]"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={uploading || !selectedFile || Boolean(isOverLimit)}
                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] bg-[var(--lp-cta-bg)] px-4 font-sans text-xs font-semibold text-[var(--lp-cta-fg)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploading && (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                )}
                <span>{uploading ? 'Uploading...' : 'Upload Video'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminShell>
  );
}
