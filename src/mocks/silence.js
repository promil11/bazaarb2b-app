if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  console.log("DEBUG: silence.js evaluated!");

  // Intercept console.warn to log warnings to our proxy
  const originalConsoleWarn = console.warn;
  console.warn = function(...args) {
    const errorStr = 'Console Warning:\n' + args.map(arg => {
      if (arg instanceof Error) return arg.message + '\n' + arg.stack;
      if (typeof arg === 'object') {
        try {
          return JSON.stringify(arg, null, 2);
        } catch {
          return String(arg);
        }
      }
      return String(arg);
    }).join(' ') + '\nStack trace:\n' + new Error().stack;

    trackError(errorStr);
    originalConsoleWarn.apply(console, args);
  };

  // Polyfill setImmediate and clearImmediate for browsers (required by components like React Native Carousel)
  if (typeof window.setImmediate === 'undefined') {
    window.setImmediate = function(fn, ...args) {
      return setTimeout(() => fn(...args), 0);
    };
  }
  if (typeof window.clearImmediate === 'undefined') {
    window.clearImmediate = function(id) {
      clearTimeout(id);
    };
  }

  window.allErrors = [];
  window.lastError = null;

  function trackError(errorStr) {
    window.lastError = errorStr;
    window.allErrors.push(errorStr);

    // Send error details to our local CORS proxy server to log it to a workspace file
    fetch('http://localhost:8085/log-error', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: errorStr
    }).catch(() => {});

    // Poll until document.body is available to display the error visually
    const intervalId = setInterval(() => {
      if (document.body) {
        clearInterval(intervalId);
        
        // Prevent duplicate boxes for the exact same error string
        const id = 'err_' + errorStr.replace(/[^a-z0-9]/ig, '_').substring(0, 100);
        if (document.getElementById(id)) return;

        const errorText = document.createElement('pre');
        errorText.id = id;
        errorText.style.color = 'red';
        errorText.style.padding = '20px';
        errorText.style.fontSize = '14px';
        errorText.style.whiteSpace = 'pre-wrap';
        errorText.style.backgroundColor = '#fee';
        errorText.style.border = '1px solid red';
        errorText.style.margin = '10px';
        errorText.style.position = 'relative';
        errorText.style.zIndex = '999999';
        errorText.textContent = errorStr;
        document.body.appendChild(errorText);
      }
    }, 50);
  }

  // Intercept console.error immediately
  const originalConsoleError = console.error;
  console.error = function(...args) {
    const errorStr = 'Console Error:\n' + args.map(arg => {
      if (arg instanceof Error) return arg.message + '\n' + arg.stack;
      if (typeof arg === 'object') {
        try {
          return JSON.stringify(arg, null, 2);
        } catch {
          return String(arg);
        }
      }
      return String(arg);
    }).join(' ') + '\nStack trace:\n' + new Error().stack;

    trackError(errorStr);
    originalConsoleError.apply(console, args);
  };

  // Register unhandled error listeners
  window.addEventListener('error', function(event) {
    const errorStr = 'Unhandled Error:\n' + event.message + '\nStack:\n' + (event.error ? event.error.stack : '');
    trackError(errorStr);
  });

  window.addEventListener('unhandledrejection', function(event) {
    const errorStr = 'Unhandled Rejection:\n' + event.reason + '\nStack:\n' + (event.reason ? event.reason.stack : '');
    trackError(errorStr);
  });

  // Shim requireNativeComponent and TurboModuleRegistry synchronously
  try {
    const RN = require('react-native');
    
    if (!RN.requireNativeComponent) {
      RN.requireNativeComponent = (name) => {
        const React = require('react');
        return class DummyComponent extends React.Component {
          render() {
            return React.createElement('div', { 
              style: this.props.style,
              ...this.props
            }, this.props.children);
          }
        };
      };
      console.log("DEBUG: Successfully shimmed requireNativeComponent!");
    }

    if (!RN.TurboModuleRegistry) {
      RN.TurboModuleRegistry = {
        get: (name) => null,
        getEnforcing: (name) => ({}),
      };
      console.log("DEBUG: Successfully created TurboModuleRegistry shim!");
    } else {
      RN.TurboModuleRegistry.get = RN.TurboModuleRegistry.get || (() => null);
      RN.TurboModuleRegistry.getEnforcing = RN.TurboModuleRegistry.getEnforcing || (() => ({}));
      console.log("DEBUG: Successfully patched TurboModuleRegistry!");
    }
  } catch (e) {
    console.error("DEBUG: Failed to shim React Native modules", e);
  }
}
