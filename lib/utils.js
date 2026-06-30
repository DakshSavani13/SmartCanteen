export function formatPrice(price) {
  return `₹${Number(price).toFixed(0)}`;
}

export function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTime(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDateTime(dateStr) {
  return `${formatDate(dateStr)}, ${formatTime(dateStr)}`;
}

export function timeAgo(dateStr) {
  const now = Date.now();
  const past = new Date(dateStr).getTime();
  const diffMs = now - past;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export function getStatusColor(status) {
  const map = {
    placed: 'warning',
    preparing: 'info',
    ready: 'success',
    collected: 'purple',
    cancelled: 'danger',
  };
  return map[status] || 'accent';
}

export function getStatusLabel(status) {
  const map = {
    placed: 'Order Placed',
    preparing: 'Preparing',
    ready: 'Ready for Pickup',
    collected: 'Collected',
    cancelled: 'Cancelled',
  };
  return map[status] || status;
}

