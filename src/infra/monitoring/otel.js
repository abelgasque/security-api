import {
    diag,
    DiagConsoleLogger,
    DiagLogLevel,
} from '@opentelemetry/api';

import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-grpc';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-grpc';
import { CompressionAlgorithm } from '@opentelemetry/otlp-exporter-base';
import { credentials } from '@grpc/grpc-js';

diag.setLogger(new DiagConsoleLogger(), DiagLogLevel.ERROR);

const traceExporter = new OTLPTraceExporter({
    url: process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT || 'opentelemetry-collector:4317',
    credentials: credentials.createInsecure(),
    compression: CompressionAlgorithm.GZIP,
});

const metricExporter = new OTLPMetricExporter({
    url: process.env.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT || 'opentelemetry-collector:4317',
    credentials: credentials.createInsecure(),
    compression: CompressionAlgorithm.GZIP,
});

const metricReader = new PeriodicExportingMetricReader({
    exporter: metricExporter,
    exportIntervalMillis: Number(process.env.OTEL_METRIC_EXPORT_INTERVAL) || 10000,
    exportTimeoutMillis: Number(process.env.OTEL_METRIC_EXPORT_TIMEOUT) || 3000,
});

const sdk = new NodeSDK({
    traceExporter,
    metricReader,
    instrumentations: [
        getNodeAutoInstrumentations({
            '@opentelemetry/instrumentation-express': { enabled: true },
            '@opentelemetry/instrumentation-http': { enabled: true },
        }),
    ],
});

process.on('beforeExit', async () => {
    await sdk.shutdown();
});

sdk.start();

export { };