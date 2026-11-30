import app from '../hono/hono';
import loginService from '../service/login-service';
import result from '../model/result';
import userContext from '../security/user-context';

app.post('/login', async (c) => {
	const data = await loginService.passwordLogin(c, await c.req.json());
	return c.json(result.ok(data));
});

app.post('/login/2fa/verify', async (c) => {
	const data = await loginService.verify2faTotp(c, await c.req.json());
	return c.json(result.ok(data));
});

app.post('/login/2fa/passkey', async (c) => {
	const data = await loginService.verify2faPasskey(c, await c.req.json());
	return c.json(result.ok(data));
});

app.post('/login/2fa/passkeyOptions', async (c) => {
	const data = await loginService.get2faPasskeyOptions(c, await c.req.json());
	return c.json(result.ok(data));
});

app.post('/register', async (c) => {
	const jwt = await loginService.register(c, await c.req.json());
	return c.json(result.ok(jwt));
});

app.delete('/logout', async (c) => {
	await loginService.logout(c, userContext.getUserId(c));
	return c.json(result.ok());
});
