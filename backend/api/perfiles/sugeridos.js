useEffect(() => {
  const cargarSugeridos = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/perfiles/sugeridos', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      setPerfiles(data);
    } catch (error) {
      console.error("Error cargando sugerencias", error);
    } finally {
      setCargando(false);
    }
  };
  cargarSugeridos();
}, []);