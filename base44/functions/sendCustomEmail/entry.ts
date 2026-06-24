
import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import sgMail from 'npm:@sendgrid/mail@8.1.1';

Deno.serve(async (req) => {
    // Habilita CORS para permitir que o frontend chame esta função
    if (req.method === 'OPTIONS') {
        return new Response(null, {
            status: 204,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'POST, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            },
        });
    }

    try {
        const base44 = createClientFromRequest(req);
        // Opcional: Garante que apenas usuários logados possam enviar emails
        const user = await base44.auth.me();
        if (!user) {
            return new Response(JSON.stringify({ error: 'Não autorizado' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
            });
        }

        // Verifica se a chave API está configurada
        const apiKey = Deno.env.get('SENDGRID_API_KEY');
        if (!apiKey) {
            return new Response(JSON.stringify({ 
                error: 'SENDGRID_API_KEY não configurada nas variáveis de ambiente' 
            }), {
                status: 500,
                headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
            });
        }

        sgMail.setApiKey(apiKey);

        const { to, subject, body, from_name } = await req.json();

        if (!to || !subject || !body) {
            return new Response(JSON.stringify({ error: 'Campos obrigatórios ausentes: to, subject, body' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
            });
        }

        // ATUALIZAÇÃO: Usar o email que está sendo verificado no SendGrid.
        const fromEmail = 'mrocha@interativaengenharia.com.br';
        
        console.log('Tentando enviar email de:', fromEmail, 'para:', to);

        const msg = {
            to: to,
            from: {
                email: fromEmail,
                name: from_name || 'Interativa Engenharia',
            },
            subject: subject,
            html: body.replace(/\n/g, '<br>'), // Converte quebras de linha para HTML
        };

        const result = await sgMail.send(msg);
        console.log('Email enviado com sucesso:', result);

        return new Response(JSON.stringify({ success: true, message: 'Email enviado com sucesso!' }), {
            status: 200,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        });
    } catch (error) {
        console.error('Erro detalhado no SendGrid:', error);
        console.error('Response body:', error.response?.body);
        
        let errorMessage = 'Falha ao enviar o email.';
        
        if (error.response?.body?.errors) {
            errorMessage = error.response.body.errors.map(e => e.message).join(' ');
        } else if (error.message) {
            errorMessage = error.message;
        }

        return new Response(JSON.stringify({ 
            error: 'Falha ao enviar email', 
            details: errorMessage,
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        });
    }
});
