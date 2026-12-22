/* Guiones de Audio Briefing (eleven_v4 + Audio Tags) — tono amigable, cercano y sin humo */

window.RAG_AUDIO_DATA = {
  tabs: {
    inicio: {
      id: 'rag-inicio',
      title: 'Datos vivos y RAG · Cuándo sí y cuándo no usar streaming',
      src: 'audio/rag-inicio.mp3?v=2',
      script:
        '[curious] ¿De qué te sirve pagar el modelo más listo del planeta si te contesta con los precios de ayer... o con un archivo que borraste hace dos semanas? [playful] Pues eso. [confident] Aquí te enseñamos cuándo te basta una actualización sencilla por aviso y cuándo necesitas eventos en tiempo real para que tu conocimiento nunca se quede antiguo.'
    },
    ingesta: {
      id: 'rag-ingesta',
      title: 'Ingesta, chunking y el peligro de los embeddings zombis',
      src: 'audio/rag-ingesta.mp3?v=2',
      script:
        '[dramatic] ¡Cuidado con los vectores zombis! Borras un documento, respiras tranquilo... pero sus trozos antiguos siguen vivos en el índice respondiendo a los clientes como si nada. [warmly] Prueba aquí el laboratorio de fragmentación, solapamiento y borrados limpios para que tu base de datos duerma en paz.'
    },
    retrieval: {
      id: 'rag-retrieval',
      title: 'Búsqueda híbrida, memoria y caché semántica',
      src: 'audio/rag-retrieval.mp3?v=2',
      script:
        '[playful] A los vectores les cuesta un mundo acertar códigos exactos o referencias raras de catálogo. [confident] Si mezclas búsqueda semántica con búsqueda clásica por palabras y le sumas una memoria de respuestas frecuentes, la precisión se dispara y la factura baja en picado.'
    },
    resiliencia: {
      id: 'rag-resiliencia',
      title: 'Presupuesto de latencia, resiliencia y costes reales',
      src: 'audio/rag-resiliencia.mp3?v=2',
      script:
        '[curious] ¿Por qué tarda cuatro segundos en responder un chat que debería ir como un tiro? [confident] Cada pasito suma: buscar, reordenar y redactar. Aquí ves el presupuesto de tiempo al milisegundo y calculas tu coste mensual antes de llevarte un susto en la factura.'
    },
    evaluacion: {
      id: 'rag-evaluacion',
      title: 'Evaluación objetiva: RAGAS, Recall y observabilidad',
      src: 'audio/rag-evaluacion.mp3?v=2',
      script:
        '[playful] Evaluar un asistente a ojo diciendo «yo creo que hoy responde mejor» es deporte de riesgo. [confident] Aquí mides fidelidad, relevancia y trazas de punta a punta en cada cambio para enterarte antes de que lo note tu jefe.'
    },
    seguridad: {
      id: 'rag-seguridad',
      title: 'Permisos en pre-filtro, privacidad y anti-patrones',
      src: 'audio/rag-seguridad.mp3?v=2',
      script:
        '[dramatic] Comprobar permisos después de recuperar el documento es como cerrar la puerta cuando ya se llevaron el sofá. [confident] Los permisos se filtran siempre antes de tocar el índice. Repasa además los diez errores clásicos que tumban proyectos reales.'
    },
    prompts: {
      id: 'rag-prompts',
      title: 'Prompts de producción, glosario y plan de 90 días',
      src: 'audio/rag-prompts.mp3?v=2',
      script:
        '[warmly] Para rematar con buen sabor de boca, llévate catorce plantillas listas para copiar, treinta y dos conceptos explicados en cristiano, un diagnóstico rápido y un plan práctico de noventa días sin vueltas.'
    }
  }
};
