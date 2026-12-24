/* ==========================================================================
   rag.fenix.ninja — Frontier Firm Extensions (100% client-side)
   1. Comparador Zero-Copy / Mirroring / ETL / CDC (#tab-ingesta)
   2. Constructor de Capa Semántica YAML / JSON-LD (#tab-retrieval)
   ========================================================================== */

(() => {
  const ZERO_COPY_MODES = {
    etl: {
      label: 'ETL',
      title: 'ETL clásico por lotes (Batch Copy)',
      dup: 'Alta (copia completa periódica)',
      latency: 'Horas → 1 día',
      cost: 'Alto en mantenimiento y almacenamiento duplicado',
      formats: 'CSV, Parquet, tablas warehouse',
      when: 'Histórico frío o migraciones puntuales donde el dato no cambia durante horas.',
      stack: 'Cron / Airflow → Object Storage (Parquet) → DuckDB / Warehouse',
      tip: 'Si necesitas que un agente responda sobre precios, inventario o permisos de hace 30 segundos, ETL batch te deja ciego.'
    },
    mirroring: {
      label: 'Mirroring',
      title: 'Mirroring casi en tiempo real (Replica lógica)',
      dup: 'Media (réplica sincronizada en formato abierto)',
      latency: 'Segundos → 1–5 min',
      cost: 'Bajo en tuberías; medio en almacenamiento espejo',
      formats: 'Delta Lake, Apache Iceberg, Parquet',
      when: 'Analítica y agentes que leen tablas operativas (Postgres, MySQL, SQL Server) sin sobrecargar la base de producción.',
      stack: 'Postgres WAL / Logical Replication → Iceberg / Delta Lake → Trino / DuckDB',
      tip: 'Evitas programar ETL manuales y proteges tu base operativa de consultas pesadas de agentes.'
    },
    zerocopy: {
      label: 'Zero-Copy',
      title: 'Zero-Copy Shortcuts (Acceso en origen)',
      dup: 'Cero (sin duplicar bytes)',
      latency: 'Tiempo real en consulta',
      cost: 'Mínimo en almacenamiento; cero egress redundante',
      formats: 'Apache Iceberg, Delta Lake, Parquet sobre S3/GCS/Azure',
      when: 'Múltiples dominios o equipos comparten el mismo lago de datos abiertos sin pagar copias ni crear silos.',
      stack: 'S3 / R2 / ADLS (Iceberg / Delta) → Catálogo único (Unity / Nessie / Polaris) → Agentes y BI',
      tip: 'Antes de montar un pipeline de copia nuevo, comprueba si un catálogo abierto sobre Parquet/Iceberg resuelve el acceso con cero duplicación.'
    },
    cdc: {
      label: 'CDC',
      title: 'CDC Streaming + Eventos (Conocimiento vivo)',
      dup: 'Controlada (índice derivado + tombstones)',
      latency: 'Sub-segundo → pocos segundos',
      cost: 'Medio/alto en operación; imprescindible si exige borrado vivo',
      formats: 'Debezium / Kafka / Redpanda → Chunks + ACL + Tombstones',
      when: 'Agentes y RAG donde borrar o revocar permisos debe propagarse al índice vectorial en segundos (RGPD, precios vivos, fraude).',
      stack: 'DB → Debezium CDC → Kafka/Redpanda → Sink (Vector + Tombstone DELETE) → ACL Pre-filter',
      tip: 'Úsalo solo cuando la frescura o el derecho al olvido lo exijan; para tablas analíticas tranquilas, Zero-Copy o Mirroring salen mucho más baratos.'
    }
  };

  const METRIC_PRESETS = {
    arr: {
      id: 'arr',
      name: 'ARR (Ingresos Recurrentes Anuales)',
      owner: 'Finanzas / RevOps',
      source: 'billing.subscriptions_iceberg',
      formula: 'SUM(mrr_active_eur) * 12 (excluye impuestos y one-off)',
      threshold: 'Frescura <= 24h · Discrepancia máx. 0.5%',
      relations: 'Customer -> Subscription -> Invoice'
    },
    churn: {
      id: 'churn',
      name: 'Churn Neto Mensual',
      owner: 'Customer Success',
      source: 'crm.accounts_delta',
      formula: '(mrr_lost_eur - mrr_expansion_eur) / mrr_start_eur',
      threshold: 'Frescura <= 24h · Sin valores nulos en account_id',
      relations: 'Account -> Renewal -> SupportTicket'
    },
    ticket: {
      id: 'ticket',
      name: 'Ticket Resuelto (FCR)',
      owner: 'Soporte / Operaciones',
      source: 'support.tickets_cdc',
      formula: 'COUNT(status = "closed" AND reopen_count = 0)',
      threshold: 'Frescura <= 5 min · ACL pre-filter por tenant_id',
      relations: 'Customer -> Ticket -> AgentAction'
    },
    invoice: {
      id: 'invoice',
      name: 'Factura Conciliada',
      owner: 'Tesorería / Contabilidad',
      source: 'erp.invoices_mirror',
      formula: 'invoice_status = "matched" AND ABS(bank_eur - invoice_eur) <= 0.01',
      threshold: 'Frescura <= 1h · Pausa HITL si importe > 500 EUR',
      relations: 'Vendor -> PurchaseOrder -> Invoice -> Payment'
    },
    lead: {
      id: 'lead',
      name: 'Lead Cualificado (SQL)',
      owner: 'Ventas / Marketing',
      source: 'crm.leads_zerocopy',
      formula: 'fit_score >= 70 AND intent_signal = true AND consent_rgpd = true',
      threshold: 'Frescura <= 15 min · PII enmascarada antes del LLM',
      relations: 'Contact -> Company -> Opportunity'
    },
    margin: {
      id: 'margin',
      name: 'Margen Neto por Tarea IA',
      owner: 'FinOps / Ingeniería',
      source: 'otel.agent_runs_parquet',
      formula: 'value_eur - (tokens_cost_eur + infra_cost_eur + human_review_eur)',
      threshold: 'Frescura <= 1h · Alerta FinOps si margen < 20%',
      relations: 'AgentRun -> ModelRoute -> CostCenter'
    }
  };

  function initZeroCopySelector() {
    const btns = document.querySelectorAll('#zc-btns button[data-zc]');
    const tbody = document.getElementById('zc-tbody');
    const detail = document.getElementById('zc-detail');
    if (!btns.length || !tbody || !detail) return;

    function render(activeKey) {
      btns.forEach((b) => {
        const isActive = b.dataset.zc === activeKey;
        b.classList.toggle('active-blue', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });
      tbody.innerHTML = Object.entries(ZERO_COPY_MODES)
        .map(([k, m]) => {
          const hi = k === activeKey ? ' style="background:rgba(242,92,31,0.12);border-left:2px solid #F25C1F;"' : '';
          return `<tr${hi}>
            <td><strong>${m.label}</strong></td>
            <td>${m.dup}</td>
            <td>${m.latency}</td>
            <td>${m.formats}</td>
          </tr>`;
        })
        .join('');
      const cur = ZERO_COPY_MODES[activeKey];
      detail.innerHTML = `
        <strong>${cur.title}</strong><br>
        <span style="color:var(--muted)">Cuándo usarlo:</span> ${cur.when}<br>
        <span style="color:var(--muted)">Stack abierto:</span> <span class="mono">${cur.stack}</span><br>
        <span style="color:#F25C1F;font-weight:600">Regla práctica:</span> ${cur.tip}
      `;
    }

    btns.forEach((b) => b.addEventListener('click', () => render(b.dataset.zc)));
    render('zerocopy');
  }

  function initSemanticLayerBuilder() {
    const presetSel = document.getElementById('sem-preset');
    const nameIn = document.getElementById('sem-name');
    const ownerIn = document.getElementById('sem-owner');
    const sourceIn = document.getElementById('sem-source');
    const formulaIn = document.getElementById('sem-formula');
    const outPre = document.getElementById('sem-output');
    const fmtBtns = document.querySelectorAll('#sem-fmt-btns button[data-sem-fmt]');
    const copyBtn = document.getElementById('sem-copy-btn');
    if (!presetSel || !outPre) return;

    let fmt = 'yaml';

    function loadPreset(key) {
      const p = METRIC_PRESETS[key] || METRIC_PRESETS.arr;
      nameIn.value = p.name;
      ownerIn.value = p.owner;
      sourceIn.value = p.source;
      formulaIn.value = p.formula;
      updateOutput(p);
    }

    function updateOutput(basePreset) {
      const p = basePreset || METRIC_PRESETS[presetSel.value] || METRIC_PRESETS.arr;
      const metric = {
        id: p.id,
        name: nameIn.value.trim() || p.name,
        owner: ownerIn.value.trim() || p.owner,
        source_of_truth: sourceIn.value.trim() || p.source,
        definition: formulaIn.value.trim() || p.formula,
        quality_sla: p.threshold,
        relations: p.relations,
        open_formats: ['Apache Iceberg', 'Delta Lake', 'Parquet']
      };

      if (fmt === 'yaml') {
        outPre.textContent = [
          'version: "1.0"',
          'semantic_layer: "fenix-open-ontology"',
          'metrics:',
          `  - id: ${metric.id}`,
          `    name: "${metric.name.replace(/"/g, '\\"')}"`,
          `    owner: "${metric.owner.replace(/"/g, '\\"')}"`,
          `    source_of_truth: "${metric.source_of_truth.replace(/"/g, '\\"')}"`,
          `    definition: "${metric.definition.replace(/"/g, '\\"')}"`,
          `    quality_sla: "${metric.quality_sla}"`,
          `    relations: "${metric.relations}"`,
          '    consumers: ["BI", "Streaming RAG", "AI Agents"]'
        ].join('\n');
      } else {
        outPre.textContent = JSON.stringify(
          {
            '@context': 'https://schema.org',
            '@type': 'DefinedTerm',
            '@id': `https://rag.fenix.ninja/#metric-${metric.id}`,
            name: metric.name,
            description: `${metric.definition} | Fuente: ${metric.source_of_truth} | Owner: ${metric.owner} | SLA: ${metric.quality_sla}`,
            inDefinedTermSet: 'https://rag.fenix.ninja/#semantic-layer',
            additionalProperty: [
              { '@type': 'PropertyValue', name: 'owner', value: metric.owner },
              { '@type': 'PropertyValue', name: 'source_of_truth', value: metric.source_of_truth },
              { '@type': 'PropertyValue', name: 'relations', value: metric.relations },
              { '@type': 'PropertyValue', name: 'quality_sla', value: metric.quality_sla }
            ]
          },
          null,
          2
        );
      }
    }

    presetSel.addEventListener('change', () => loadPreset(presetSel.value));
    [nameIn, ownerIn, sourceIn, formulaIn].forEach((el) =>
      el.addEventListener('input', () => updateOutput())
    );
    fmtBtns.forEach((b) =>
      b.addEventListener('click', () => {
        fmt = b.dataset.semFmt;
        fmtBtns.forEach((x) => x.classList.toggle('active-blue', x === b));
        updateOutput();
      })
    );
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(outPre.textContent);
          const orig = copyBtn.textContent;
          copyBtn.textContent = 'Copiado ✓';
          setTimeout(() => (copyBtn.textContent = orig), 1400);
        } catch {
          // ignore
        }
      });
    }

    loadPreset('arr');
  }

  function mountExtraAudios() {
    if (!window.CORP_AUDIO || !window.RAG_AUDIO_DATA || !window.RAG_AUDIO_DATA.extras) return;
    document.querySelectorAll('.rag-audio-slot[data-audio-extra]').forEach((slot) => {
      const item = window.RAG_AUDIO_DATA.extras[slot.dataset.audioExtra];
      if (item) window.CORP_AUDIO.mount(slot, item, { compact: true });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initZeroCopySelector();
    initSemanticLayerBuilder();
    mountExtraAudios();
  });
})();
