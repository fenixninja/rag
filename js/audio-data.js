/* Guiones de Audio Briefing (eleven_v4 · español natural) para rag.corporate.fenix.ninja */

window.RAG_AUDIO_DATA = {
  tabs: {
    inicio: {
      id: 'rag-inicio',
      title: 'Datos vivos y RAG · Cuándo sí y cuándo no usar streaming',
      src: 'audio/rag-inicio.mp3',
      script:
        '[curious] ¿De qué sirve tener el mejor modelo del mercado si responde con datos de ayer... o con un documento borrado la semana pasada? [confident] Aquí aterrizamos el patrón de datos en tiempo real para sistemas de recuperación: cuándo te basta un webhook sencillo y cuándo necesitas eventos en vivo para que el contexto nunca caduque.'
    },
    ingesta: {
      id: 'rag-ingesta',
      title: 'Ingesta, chunking y el peligro de los embeddings zombis',
      src: 'audio/rag-ingesta.mp3',
      script:
        '[serious] El fallo más silencioso de un sistema de conocimiento ocurre al borrar o actualizar un archivo: el documento desaparece, pero sus vectores viejos siguen vivos respondiendo a los usuarios. [confident] Prueba aquí el laboratorio de fragmentación, solapamiento y borrados propagados para mantener tu índice limpio.'
    },
    retrieval: {
      id: 'rag-retrieval',
      title: 'Búsqueda híbrida, memoria y caché semántica',
      src: 'audio/rag-retrieval.mp3',
      script:
        '[confident] La búsqueda puramente vectorial falla con códigos exactos, referencias de producto y siglas internas. [warmly] Combinar búsqueda densa con léxica mediante fusión de rangos y añadir una caché semántica dispara la precisión y recorta latencia y coste en producción.'
    },
    resiliencia: {
      id: 'rag-resiliencia',
      title: 'Presupuesto de latencia, resiliencia y costes reales',
      src: 'audio/rag-resiliencia.mp3',
      script:
        '[serious] En producción cada milisegundo cuenta: vectorizar, consultar índices, reordenar y generar respuesta suma rápido. [confident] Inspecciona el presupuesto de latencia paso a paso y modela tu coste mensual antes de escalar infraestructura.'
    },
    evaluacion: {
      id: 'rag-evaluacion',
      title: 'Evaluación objetiva: RAGAS, Recall y OpenTelemetry',
      src: 'audio/rag-evaluacion.mp3',
      script:
        '[dramatic] Evaluar un sistema de recuperación a ojo es la receta segura para degradarlo en silencio. [confident] Mide fidelidad, relevancia, precisión en los primeros resultados y trazas distribuidas en cada cambio antes de subir a producción.'
    },
    seguridad: {
      id: 'rag-seguridad',
      title: 'Permisos en pre-filtro, privacidad y anti-patrones',
      src: 'audio/rag-seguridad.mp3',
      script:
        '[serious] Filtrar permisos después de recuperar documentos es una fuga de información garantizada. [confident] Aquí compruebas por qué las listas de acceso deben aplicarse siempre en pre-filtro, cómo evitar el envenenamiento de datos y los diez anti-patrones que rompen proyectos reales.'
    },
    prompts: {
      id: 'rag-prompts',
      title: 'Prompts de producción, glosario y plan de 90 días',
      src: 'audio/rag-prompts.mp3',
      script:
        '[warmly] Cierra el aprendizaje con catorce plantillas operativas listas para copiar, treinta y dos conceptos explicados en detalle, un diagnóstico rápido y una hoja de ruta pragmática de noventa días.'
    }
  }
};
