import React, { useEffect, useRef, useState } from 'react';
import { useStore } from 'react-redux';

const MicroFrontendLoader = ({ name, host, mountPath }) => {
  const containerRef = useRef(null);
  const store = useStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    const loadMicroFrontend = async () => {
      // Wait for container to be ready
      if (!containerRef.current) {
        console.log(`Container not ready for ${name}, waiting...`);
        return;
      }

      try {
        console.log(`Loading microfrontend ${name} from ${host}/${mountPath}`);

        // Check if already loaded
        if (window[name] && window[name].mount && !mountedRef.current) {
          console.log(`${name} already loaded, mounting...`);
          window[name].mount(containerRef.current, store);
          mountedRef.current = true;
          setLoading(false);
          return;
        }

        // Don't load script if already loading/loaded
        if (mountedRef.current) {
          return;
        }

        // Load the microfrontend script
        const script = document.createElement('script');
        script.src = `${host}/${mountPath}`;
        script.crossOrigin = 'anonymous';

        script.onload = () => {
          console.log(`${name} script loaded successfully`);
          // Wait a tick to ensure script is fully evaluated
          setTimeout(() => {
            if (window[name] && window[name].mount && containerRef.current) {
              console.log(`Mounting ${name}...`);
              window[name].mount(containerRef.current, store);
              mountedRef.current = true;
              setLoading(false);
            } else {
              const err = `${name} loaded but mount function not found or container missing`;
              console.error(err, {
                windowName: !!window[name],
                mount: !!(window[name] && window[name].mount),
                container: !!containerRef.current,
              });
              setError(err);
              setLoading(false);
            }
          }, 0);
        };

        script.onerror = (e) => {
          const err = `Failed to load script from ${host}/${mountPath}`;
          console.error(err, e);
          setError(err);
          setLoading(false);
        };

        document.head.appendChild(script);
      } catch (error) {
        console.error(`Error loading microfrontend ${name}:`, error);
        setError(error.message);
        setLoading(false);
      }
    };

    loadMicroFrontend();

    return () => {
      // Unmount the microfrontend
      if (window[name] && window[name].unmount && containerRef.current && mountedRef.current) {
        console.log(`Unmounting ${name}...`);
        window[name].unmount(containerRef.current);
        mountedRef.current = false;
      }
    };
  }, [name, host, mountPath, store]);

  if (error) {
    return <div style={{ color: 'red' }}>Error loading {name}: {error}</div>;
  }

  return (
    <div ref={containerRef} style={{ minHeight: loading ? '100px' : 'auto' }}>
      {loading && <div>Loading {name}...</div>}
    </div>
  );
};

export default MicroFrontendLoader;
