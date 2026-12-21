const types = {
  allFiles: '*/*',
  images: 'image/*',
  pdf: 'application/pdf',
  plainText: 'text/plain',
};

const isCancel = (err) => Boolean(err && err.code === 'DOCUMENT_PICKER_CANCELED');

const pick = async ({ type = [types.allFiles], allowMultiSelection = false } = {}) => {
  if (typeof document === 'undefined') {
    return [];
  }

  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = !!allowMultiSelection;
    input.accept = Array.isArray(type) ? type.join(',') : type || '*/*';
    input.style.display = 'none';

    let settled = false;

    const cleanup = () => {
      if (input.parentNode) {
        input.parentNode.removeChild(input);
      }
      window.removeEventListener('focus', onFocus);
    };

    const onFocus = () => {
      setTimeout(() => {
        if (!settled) {
          settled = true;
          cleanup();
          const err = new Error('User canceled document picker');
          err.code = 'DOCUMENT_PICKER_CANCELED';
          reject(err);
        }
      }, 300);
    };

    input.onchange = () => {
      settled = true;
      const files = Array.from(input.files || []);
      cleanup();
      if (!files.length) {
        const err = new Error('User canceled document picker');
        err.code = 'DOCUMENT_PICKER_CANCELED';
        reject(err);
        return;
      }
      const mapped = files.map((file) => ({
        uri: URL.createObjectURL(file),
        name: file.name,
        type: file.type || 'application/octet-stream',
        size: file.size,
        file,
      }));
      resolve(mapped);
    };

    window.addEventListener('focus', onFocus, { once: true });
    document.body.appendChild(input);
    input.click();
  });
};

const pickSingle = async (opts) => {
  const results = await pick({ ...opts, allowMultiSelection: false });
  return results[0];
};

const DocumentPicker = {
  types,
  isCancel,
  pick,
  pickSingle,
};

export default DocumentPicker;
export { types, isCancel, pick, pickSingle };
