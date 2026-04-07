import { useState, useEffect } from 'react';
import { getTenant, callwebService } from '../utils/helpers';

export const CreateSamplePhysicalProduct = ({ tools, onMessage, csrf, securityContext }) => {
    const [result, setResult] = useState(null);

    const handleCreateProduct = async () => {
        console.log('[CreateSamplePhysicalProduct] handleCreateProduct called');
        console.log('[CreateSamplePhysicalProduct] tools received:', tools);

        for (const tool of tools) {
            console.log('[CreateSamplePhysicalProduct] Processing tool:', tool);
            try {
                const endpoint = tool.args?.endpoint || {};
                console.log('[CreateSamplePhysicalProduct] Extracted endpoint:', endpoint);

                if (!endpoint) {
                    console.warn('[CreateSamplePhysicalProduct] No endpoint found');
                    setResult({ error: 'No endpoint found' });
                    return;
                }

                const { method, baseUrl, pathTemplate, body } = endpoint;
                console.log('[CreateSamplePhysicalProduct] Extracted - method:', method, 'baseUrl:', baseUrl, 'pathTemplate:', pathTemplate);

                const tenant = await getTenant();
                console.log('[CreateSamplePhysicalProduct] tenant:', tenant);

                const normalizedTenant = (tenant || '').replace(/\/+$/, '');
                const rawBaseUrl = (baseUrl || '').trim();
                const placeholderPattern = /\{\s*3dspace\s*\}/i;

                let resolvedBaseUrl = rawBaseUrl.replace(placeholderPattern, normalizedTenant);
                if (resolvedBaseUrl === rawBaseUrl) {
                    if (/^https?:\/\//i.test(rawBaseUrl)) {
                        resolvedBaseUrl = rawBaseUrl;
                    } else if (rawBaseUrl.startsWith('/')) {
                        resolvedBaseUrl = `${normalizedTenant}${rawBaseUrl}`;
                    } else {
                        resolvedBaseUrl = `${normalizedTenant}/${rawBaseUrl}`;
                    }
                }

                const normalizedPath = pathTemplate
                    ? (pathTemplate.startsWith('/') ? pathTemplate : `/${pathTemplate}`)
                    : '';
                const url = `${resolvedBaseUrl.replace(/\/+$/, '')}${normalizedPath}`;
                console.log('[CreateSamplePhysicalProduct] Final URL:', url);

                const { items } = body || {};
                const endpointHeaders =
                    endpoint?.headers && typeof endpoint.headers === 'object' && !Array.isArray(endpoint.headers)
                        ? endpoint.headers
                        : {};
                const requestHeaders = {
                    ...endpointHeaders,
                    ...(csrf && typeof csrf === 'object' ? csrf : {}),
                };
                if (securityContext) {
                    requestHeaders.SecurityContext = securityContext;
                }

                console.log('[CreateSamplePhysicalProduct] items count:', items?.length, 'headers:', requestHeaders);

                const batchResults = [];
                if (items?.length > 50) {
                    console.log('[CreateSamplePhysicalProduct] Processing in batches (items > 50)');
                    // Process in batches of 50
                    for (let i = 0; i < items.length; i += 50) {
                        const batch = items.slice(i, i + 50);
                        const subBody = { items: batch };
                        console.log(`[CreateSamplePhysicalProduct] Batch ${Math.floor(i / 50) + 1}: items count =`, batch.length);

                        const batchResponse = await callwebService(method, url, subBody, requestHeaders);
                        console.log(`[CreateSamplePhysicalProduct] Batch response:`, batchResponse);
                        batchResults.push(batchResponse);
                    }
                } else {
                    console.log('[CreateSamplePhysicalProduct] Single request (items <= 50)');
                    const response = await callwebService(method, url, body, requestHeaders);
                    console.log('[CreateSamplePhysicalProduct] Single response:', response);
                    batchResults.push(response);
                }

                console.log('[CreateSamplePhysicalProduct] All batch results:', batchResults);

                const allSuccess = batchResults.every(r => r.status);
                const failedResults = batchResults.filter(r => !r.status);

                console.log('[CreateSamplePhysicalProduct] allSuccess:', allSuccess, 'failedResults count:', failedResults.length);

                if (allSuccess) {
                    const successResult = { success: true, data: batchResults.map(r => r.output) };
                    console.log('[CreateSamplePhysicalProduct] SUCCESS - Result:', successResult);
                    setResult(successResult);
                    const successMsg = `✅ All products created successfully!`;
                    console.log('[CreateSamplePhysicalProduct] Calling onMessage:', successMsg);
                    onMessage?.('assistant', successMsg);
                } else {
                    const failResult = {
                        success: false,
                        message: `${failedResults.length} of ${batchResults.length} batches failed`,
                        failed: failedResults.map(r => ({
                            error: r.error || 'Unknown error',
                            output: r.output
                        }))
                    };
                    console.log('[CreateSamplePhysicalProduct] PARTIAL FAILURE - Result:', failResult);
                    setResult(failResult);
                    const failMsg = `⚠️ ${failResult.message}`;
                    console.log('[CreateSamplePhysicalProduct] Calling onMessage:', failMsg);
                    onMessage?.('assistant', failMsg);
                }


            } catch (error) {
                console.error('[CreateSamplePhysicalProduct] ERROR caught:', error);
                setResult({ error: error.message });
                const errorMsg = `❌ Error: ${error.message}`;
                console.log('[CreateSamplePhysicalProduct] Calling onMessage with error:', errorMsg);
                onMessage?.('assistant', errorMsg);
            }
        }
    };

    useEffect(() => {
        handleCreateProduct();
    }, []);

    return (
        <div>
            {result && (
                <pre>{JSON.stringify(result, null, 2)}</pre>
            )}
        </div>
    );

};