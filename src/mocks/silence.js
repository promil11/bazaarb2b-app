if (typeof window !== 'undefined' && typeof document !== 'undefined') {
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
